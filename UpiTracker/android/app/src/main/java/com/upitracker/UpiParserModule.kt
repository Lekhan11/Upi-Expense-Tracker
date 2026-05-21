package com.upitracker

import android.util.Log
import java.util.regex.Pattern

// Shared UPI regex parsing logic used by both SMS and Notification modules
private const val TAG = "UpiParser"

data class ParsedTransaction(
    val amount: Double,
    val receiver: String,
    val dateStr: String?,
    val bankApp: String,
    val rawText: String,
    val source: String  // "SMS" or "Notification"
)

object UpiParser {

    private val amountPatterns = listOf(
        Pattern.compile("""(?:Rs\.?|₹|INR)\s*([\d,]+\.?\d*)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""amount\s*(?:is|:)?\s*([\d,]+\.?\d*)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""(?:debited|credited|paid|spent)\s+(?:Rs\.?|₹|INR)?\s*([\d,]+\.?\d*)""", Pattern.CASE_INSENSITIVE),
    )

    private val receiverPatterns = listOf(
        Pattern.compile("""(?:payee|paid to|sent to|trf to|transfer to)\s+([A-Za-z][A-Za-z0-9\s&.'-]+?)\s*(?:for\s+Rs|for\s+₹|on\s|,\s*\.|\s*ref\s|\s*$)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""(?:to|vpa|at)\s+([A-Za-z0-9@._-]+)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""(?:from|received from)\s+([A-Za-z][A-Za-z0-9\s&.'-]+?)\s*(?:on\s|,\s*\.|\s*$)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""(?:towards)\s+([A-Za-z][A-Za-z0-9\s&.'-]+?)\s*(?:on\s|,\s*\.|\s*$)""", Pattern.CASE_INSENSITIVE),
    )

    private val junkReceiverPatterns = listOf(
        Pattern.compile("""^(for|on|rs|₹|inr|ref|the|a|an|is|at)\b""", Pattern.CASE_INSENSITIVE),
    )

    private val creditSkipPatterns = listOf(
        Pattern.compile("""\bcredited\b""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""\breceived\b""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""\bdeposited\b""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""\brefunded\b""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""\bcashback\b""", Pattern.CASE_INSENSITIVE),
    )

    private val bankSmsPatterns = listOf(
        Pattern.compile("""(?:a/c|account).*debited""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""debited.*(?:UPI|IMPS|NEFT)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""\bsent\b.*Rs\.?\s*[\d,]+""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""payment.*(?:debited|sent)""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""UPI.*(?:dr|cr).*Rs""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""your account.*debited""", Pattern.CASE_INSENSITIVE),
        Pattern.compile("""\bpaid\b\s+Rs\.?\s*[\d,]+""", Pattern.CASE_INSENSITIVE),
    )

    private val datePatterns = listOf(
        Pattern.compile("""(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})"""),
        Pattern.compile("""(\d{1,2}[\/-]\d{1,2}[\/-]\d{4})"""),
        Pattern.compile("""(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4})""", Pattern.CASE_INSENSITIVE),
    )

    private val appPatterns = mapOf(
        "GPay" to Pattern.compile("""google\s*pay|gpay""", Pattern.CASE_INSENSITIVE),
        "PhonePe" to Pattern.compile("""phonepe|phone\s*pe""", Pattern.CASE_INSENSITIVE),
        "Paytm" to Pattern.compile("""paytm""", Pattern.CASE_INSENSITIVE),
        "SBI" to Pattern.compile("""\bsbi\b""", Pattern.CASE_INSENSITIVE),
        "HDFC" to Pattern.compile("""\bhdfc\b""", Pattern.CASE_INSENSITIVE),
        "ICICI" to Pattern.compile("""\bicici\b""", Pattern.CASE_INSENSITIVE),
        "Axis" to Pattern.compile("""\baxis\b""", Pattern.CASE_INSENSITIVE),
        "IOB" to Pattern.compile("""\bIOB\b""", Pattern.CASE_INSENSITIVE),
        "Canara" to Pattern.compile("""\bcanara\b""", Pattern.CASE_INSENSITIVE),
        "BOB" to Pattern.compile("""\bbob\b|\bbank\s+of\s+baroda\b""", Pattern.CASE_INSENSITIVE),
        "PNB" to Pattern.compile("""\bpnb\b""", Pattern.CASE_INSENSITIVE),
        "Kotak" to Pattern.compile("""\bkotak\b""", Pattern.CASE_INSENSITIVE),
        "Yes" to Pattern.compile("""\byes\s+bank\b""", Pattern.CASE_INSENSITIVE),
        "Union" to Pattern.compile("""\bunion\s+bank\b""", Pattern.CASE_INSENSITIVE),
        "Jio" to Pattern.compile("""\bjio\b.*\bbank\b""", Pattern.CASE_INSENSITIVE),
    )

    fun isBankOrUpiMessage(text: String): Boolean {
        Log.d(TAG, "=== isBankOrUpiMessage check ===")
        Log.d(TAG, "Input text: $text")

        // Skip credit/refund messages - we only track debits
        val isCredit = creditSkipPatterns.any { it.matcher(text).find() }
        if (isCredit) {
            Log.d(TAG, "SKIPPED: credit/refund message detected")
            return false
        }
        val result = bankSmsPatterns.any { pattern ->
            val matched = pattern.matcher(text).find()
            Log.d(TAG, "Pattern '${pattern.pattern()}' -> matched=$matched")
            matched
        }
        Log.d(TAG, "isBankOrUpiMessage result: $result")
        return result
    }

    fun extractAmount(text: String): Double? {
        Log.d(TAG, "--- extractAmount ---")
        for (pattern in amountPatterns) {
            val matcher = pattern.matcher(text)
            if (matcher.find()) {
                val numStr = matcher.group(1)?.replace(",", "") ?: continue
                val amount = numStr.toDoubleOrNull()
                Log.d(TAG, "Pattern '${pattern.pattern()}' matched group='$numStr' amount=$amount")
                if (amount != null && amount > 0) return amount
            } else {
                Log.d(TAG, "Pattern '${pattern.pattern()}' -> no match")
            }
        }
        Log.d(TAG, "extractAmount: NO amount found")
        return null
    }

    fun extractReceiver(text: String): String {
        Log.d(TAG, "--- extractReceiver ---")
        for (pattern in receiverPatterns) {
            val matcher = pattern.matcher(text)
            if (matcher.find()) {
                val name = matcher.group(1)?.trim()
                Log.d(TAG, "Pattern '${pattern.pattern()}' matched receiver='$name'")
                if (name.isNullOrBlank()) continue
                if (junkReceiverPatterns.any { it.matcher(name).find() }) {
                    Log.d(TAG, "Receiver '$name' looks like junk, skipping")
                    continue
                }
                return name.take(50)
            }
        }
        Log.d(TAG, "extractReceiver: no receiver found, returning 'Unknown'")
        return "Unknown"
    }

    fun extractDate(text: String): String? {
        Log.d(TAG, "--- extractDate ---")
        for (pattern in datePatterns) {
            val matcher = pattern.matcher(text)
            if (matcher.find()) {
                val date = matcher.group(1)
                Log.d(TAG, "Pattern '${pattern.pattern()}' matched date='$date'")
                return date
            }
        }
        Log.d(TAG, "extractDate: no date found")
        return null
    }

    fun detectSourceApp(text: String, packageName: String? = null): String {
        if (packageName != null) {
            when {
                packageName.contains("google", ignoreCase = true) -> return "GPay"
                packageName.contains("phonepe", ignoreCase = true) -> return "PhonePe"
                packageName.contains("paytm", ignoreCase = true) -> return "Paytm"
            }
        }
        for ((app, pattern) in appPatterns) {
            if (pattern.matcher(text).find()) return app
        }
        return "Unknown"
    }

    fun parse(text: String, source: String, packageName: String? = null): ParsedTransaction? {
        Log.d(TAG, ">>> parse() called | source=$source | packageName=$packageName")
        Log.d(TAG, "Full text: $text")

        if (!isBankOrUpiMessage(text)) {
            Log.w(TAG, "parse() REJECTED: isBankOrUpiMessage returned false")
            return null
        }

        val amount = extractAmount(text)
        if (amount == null) {
            Log.w(TAG, "parse() REJECTED: extractAmount returned null")
            return null
        }

        val receiver = extractReceiver(text)
        val dateStr = extractDate(text)
        val bankApp = detectSourceApp(text, packageName)

        Log.d(TAG, "parse() SUCCESS: amount=$amount receiver=$receiver date=$dateStr bankApp=$bankApp")

        return ParsedTransaction(
            amount = amount,
            receiver = receiver,
            dateStr = dateStr,
            bankApp = bankApp,
            rawText = text,
            source = source,
        )
    }
}