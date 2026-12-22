#import <React/RCTBridgeModule.h>

/**
 * The iOS side of AppUpdate. The App Store has no updater the app can ask, so
 * this only reports the installed version; the JS side compares it with the
 * version Apple's lookup service lists for the store.
 */
@interface AppUpdate : NSObject <RCTBridgeModule>
@end

@implementation AppUpdate

RCT_EXPORT_MODULE(AppUpdate);

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

/** Resolves CFBundleShortVersionString, e.g. "4.0". */
RCT_EXPORT_METHOD(version
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject)
{
  resolve([[NSBundle mainBundle] objectForInfoDictionaryKey:@"CFBundleShortVersionString"]);
}

@end
