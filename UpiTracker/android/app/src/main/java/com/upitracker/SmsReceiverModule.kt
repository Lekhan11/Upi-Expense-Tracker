package com.upitracker

import android.Manifest
import android.app.Activity
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.telephony.SmsMessage
import android.util.Log
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableNativeMap
import com.facebook.react.bridge.ReactMethod
import org.json.JSONObject

class SmsReceiverModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), ActivityEventListener {

    private val REQUEST_CODE_SMS_PERMISSION = 1001
    private var permissionPromise: Promise? = null

    init {
        reactContext.addActivityEventListener(this)
        instance = this
    }

    override fun getName(): String = NAME

    @ReactMethod
    fun hasSmsPermission(promise: Promise) {
        val hasPermission = ContextCompat.checkSelfPermission(
            reactApplicationContext,
            Manifest.permission.RECEIVE_SMS
        ) == PackageManager.PERMISSION_GRANTED
        promise.resolve(hasPermission)
    }

    @ReactMethod
    fun requestSmsPermission(promise: Promise) {
        val activity = reactApplicationContext.currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "No current activity")
            return
        }

        permissionPromise = promise
        ActivityCompat.requestPermissions(
            activity,
            arrayOf(Manifest.permission.RECEIVE_SMS, Manifest.permission.READ_SMS),
            REQUEST_CODE_SMS_PERMISSION
        )
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {}

    override fun onNewIntent(intent: Intent) {}

    @ReactMethod
    fun startListening() {}

    @ReactMethod
    fun stopListening() {}

    @ReactMethod
    fun getPendingSmsMessages(promise: Promise) {
        val prefs = reactApplicationContext.getSharedPreferences("upi_tracker_sms", Context.MODE_PRIVATE)
        val pending = prefs.getStringSet("pending_sms", emptySet()) ?: emptySet()
        Log.d("SmsReceiver", "getPendingSmsMessages: found ${pending.size} pending SMS")
        for (msg in pending) {
            Log.d("SmsReceiver", "  pending: $msg")
        }
        val messages = pending.toList()
        prefs.edit().remove("pending_sms").apply()
        promise.resolve(messages)
    }

    companion object {
        const val NAME = "SmsReceiver"
        private var instance: SmsReceiverModule? = null

        @JvmStatic
        fun processSms(context: Context, messageBody: String) {
            Log.d("SmsReceiver", ">>> processSms called")
            Log.d("SmsReceiver", "Message body: $messageBody")

            val parsed = UpiParser.parse(messageBody, "SMS")
            if (parsed == null) {
                Log.w("SmsReceiver", "processSms: UpiParser.parse returned null - SMS NOT tracked")
                return
            }

            // Save to SharedPreferences for offline recovery
            val prefs = context.getSharedPreferences("upi_tracker_sms", Context.MODE_PRIVATE)
            val pending = prefs.getStringSet("pending_sms", mutableSetOf())?.toMutableSet() ?: mutableSetOf()
            val json = JSONObject().apply {
                put("amount", parsed.amount)
                put("receiver", parsed.receiver)
                put("date", parsed.dateStr ?: "")
                put("bank_app", parsed.bankApp)
                put("raw_text", parsed.rawText)
                put("source", "SMS")
            }.toString()
            Log.d("SmsReceiver", "Saving JSON: $json")
            pending.add(json)
            prefs.edit().putStringSet("pending_sms", pending).apply()
            Log.d("SmsReceiver", "processSms SAVED to SharedPreferences. Total pending: ${pending.size}")

            // Emit real-time event to JS if module instance exists
            val module = instance
            if (module != null && module.reactApplicationContext.hasActiveCatalystInstance()) {
                val event: WritableMap = WritableNativeMap().apply {
                    putDouble("amount", parsed.amount)
                    putString("receiver", parsed.receiver)
                    putString("date", parsed.dateStr ?: "")
                    putString("bank_app", parsed.bankApp)
                    putString("raw_text", parsed.rawText)
                    putString("source", "SMS")
                }
                module.reactApplicationContext.emitDeviceEvent("onSmsReceived", event)
                Log.d("SmsReceiver", "Emitted onSmsReceived event to JS")
            } else {
                Log.d("SmsReceiver", "No active React context - SMS saved to pending, will be processed on next app launch")
            }
        }
    }
}

class SmsBroadcastReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Log.d("SmsReceiver", "=== SMS onReceive triggered ===")
        Log.d("SmsReceiver", "Intent action: ${intent.action}")

        if (intent.action != "android.provider.Telephony.SMS_RECEIVED") {
            Log.d("SmsReceiver", "Ignoring action: ${intent.action}")
            return
        }

        val bundle = intent.extras ?: run {
            Log.w("SmsReceiver", "No extras in SMS intent!")
            return
        }
        val pdus = bundle.get("pdus") as? Array<*>
        if (pdus == null) {
            Log.w("SmsReceiver", "No PDUs in SMS intent!")
            return
        }
        Log.d("SmsReceiver", "Received ${pdus.size} PDUs")

        for (pdu in pdus) {
            val messageBody: String = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val format = bundle.getString("format") ?: "3gpp"
                val smsMessage = SmsMessage.createFromPdu(pdu as? ByteArray, format)
                smsMessage?.messageBody ?: continue
            } else {
                @Suppress("DEPRECATION")
                val smsMessage = SmsMessage.createFromPdu(pdu as? ByteArray)
                smsMessage?.messageBody ?: continue
            }

            Log.d("SmsReceiver", "SMS body: $messageBody")

            val isBankMsg = UpiParser.isBankOrUpiMessage(messageBody)
            Log.d("SmsReceiver", "isBankOrUpiMessage: $isBankMsg")

            if (isBankMsg) {
                Log.d("SmsReceiver", "Processing as UPI/bank SMS...")
                SmsReceiverModule.processSms(context, messageBody)
            } else {
                Log.d("SmsReceiver", "SMS IGNORED - not a bank/UPI message")
            }
        }
    }
}