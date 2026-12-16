import Foundation
import KustomMobileSDK

/// Builds SDK objects whose initializers Objective-C can't reach.
@objc(KustomTestFactory)
public final class KustomTestFactory: NSObject {

    @objc public static func event(action: String, params: [String: String]) -> KustomProductEvent {
        KustomProductEvent(action: action, params: params, sessionId: nil)
    }

    @objc public static func eventWithNullParam(action: String) -> KustomProductEvent {
        KustomProductEvent(action: action, params: ["value": String?.none], sessionId: nil)
    }
}
