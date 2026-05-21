// ADD THESE TO android/app/src/main/AndroidManifest.xml:
//
// Inside <manifest> tag, before <application>:
//
//   <uses-permission android:name="android.permission.RECEIVE_SMS" />
//   <uses-permission android:name="android.permission.READ_SMS" />
//   <uses-permission android:name="android.permission.INTERNET" />
//
// Inside <application> tag:
//
//   <receiver android:name="com.upitracker.SmsBroadcastReceiver"
//     android:exported="true"
//     android:permission="android.permission.BROADCAST_SMS">
//     <intent-filter android:priority="999">
//       <action android:name="android.provider.Telephony.SMS_RECEIVED" />
//     </intent-filter>
//   </receiver>
//
//   <service
//     android:name="com.upitracker.UpiNotificationListenerService"
//     android:exported="false"
//     android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
//     <intent-filter>
//       <action android:name="android.service.notification.NotificationListenerService" />
//     </intent-filter>
//   </service>

// ADD THIS TO MainApplication.kt getPackages():
//
//   packages.add(new UpiTrackerPackage())

// Example MainApplication.kt patch:
//
// import com.upitracker.UpiTrackerPackage;
//
// @Override
// protected List<ReactPackage> getPackages() {
//   List<ReactPackage> packages = new PackageList(this).getPackages();
//   packages.add(new UpiTrackerPackage());
//   return packages;
// }