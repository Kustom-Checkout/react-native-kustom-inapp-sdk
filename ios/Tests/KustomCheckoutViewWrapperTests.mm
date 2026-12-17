// The example app, which hosts these tests, only builds the new architecture.
#import <XCTest/XCTest.h>
#import <OCMock/OCMock.h>

#import <KustomMobileSDK/KustomMobileSDK.h>
#import <KustomMobileSDK/KustomMobileSDK-Swift.h>
#import <react/renderer/components/RNKustomMobileSDK/EventEmitters.h>
#import <react/renderer/components/RNKustomMobileSDK/Props.h>
#import <react/renderer/componentregistry/ComponentDescriptorProvider.h>
#import <react/renderer/core/EventDispatcher.h>
#import <react/renderer/runtimescheduler/RuntimeScheduler.h>
#import <hermes/hermes.h>

#import "KustomCheckoutViewWrapper.h"
#import "react_native_kustom_inapp_sdk_Unit_RNKustomMobileSDKTests-Swift.h"

using namespace facebook;
using namespace facebook::react;

@interface KustomCheckoutViewWrapper (Testing) <KustomEventHandler, KustomSizingDelegate>
@property (nonatomic, strong) KustomCheckoutView *kustomCheckoutView;
+ (ComponentDescriptorProvider)componentDescriptorProvider;
- (void)updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps;
- (void)updateEventEmitter:(const EventEmitter::Shared &)eventEmitter;
@end

@interface KustomCheckoutViewWrapperTests : XCTestCase
@end

@implementation KustomCheckoutViewWrapperTests {
    std::unique_ptr<facebook::hermes::HermesRuntime> _runtime;
    std::unique_ptr<RuntimeScheduler> _scheduler;
    std::shared_ptr<const EventDispatcher> _dispatcher;
    KustomCheckoutViewWrapper *_wrapper;
    NSMutableArray<NSDictionary *> *_events;
}

- (void)setUp {
    [super setUp];
    _events = [NSMutableArray new];
    _runtime = facebook::hermes::makeHermesRuntime();
    _scheduler = std::make_unique<RuntimeScheduler>([](std::function<void(jsi::Runtime &)> &&) {});
    EventQueueProcessor processor(
        [](auto &&...) {}, [](auto &&...) {}, [](auto &&...) {}, std::weak_ptr<EventLogger>{});
    _dispatcher = std::make_shared<const EventDispatcher>(
        processor,
        std::make_unique<EventBeat>(std::make_shared<EventBeat::OwnerBox>(), *_scheduler),
        [](const StateUpdate &) {},
        std::weak_ptr<EventLogger>{});

    // Records what would have been sent to JavaScript, and stops it there.
    NSMutableArray *events = _events;
    jsi::Runtime *runtime = _runtime.get();
    _dispatcher->addListener(std::make_shared<const EventListener>([events, runtime](const RawEvent &event) {
        auto json = runtime->global().getPropertyAsObject(*runtime, "JSON").getPropertyAsFunction(*runtime, "stringify");
        auto payload = json.call(*runtime, event.eventPayload->asJSIValue(*runtime)).asString(*runtime).utf8(*runtime);
        NSData *data = [NSData dataWithBytes:payload.data() length:payload.size()];
        [events addObject:@{
            @"type": @(event.type.c_str()),
            @"payload": [NSJSONSerialization JSONObjectWithData:data options:0 error:nil],
        }];
        return true;
    }));

    _wrapper = [[KustomCheckoutViewWrapper alloc] initWithFrame:CGRectZero];
}

- (std::shared_ptr<RNKustomCheckoutViewEventEmitter>)emitter {
    return std::make_shared<RNKustomCheckoutViewEventEmitter>(nullptr, _dispatcher);
}

- (void)attachEmitter {
    [_wrapper updateEventEmitter:[self emitter]];
}

- (void)setReturnUrl:(const std::string &)returnUrl {
    auto props = std::make_shared<RNKustomCheckoutViewProps>();
    props->returnUrl = returnUrl;
    [_wrapper updateProps:props oldProps:nullptr];
}

- (void)testViewIsRegisteredUnderTheComponentName {
    XCTAssertEqual(std::string([KustomCheckoutViewWrapper componentDescriptorProvider].name), "RNKustomCheckoutView");
}

- (void)testReturnUrlCreatesTheCheckoutView {
    [self setReturnUrl:"test://return"];

    XCTAssertEqualObjects(_wrapper.kustomCheckoutView.returnURL.absoluteString, @"test://return");
}

- (void)testReadyIsSentOnce {
    [self setReturnUrl:"test://return"];
    [self attachEmitter];
    [self attachEmitter];

    XCTAssertEqualObjects(_events, (@[ @{ @"type": @"topCheckoutViewReady", @"payload": @{} } ]));
}

- (void)testReadyIsNotSentWithoutACheckoutView {
    [self attachEmitter];

    XCTAssertEqualObjects(_events, @[]);
}

- (void)testProductEventIsSentAsOnEvent {
    [self attachEmitter];

    [_wrapper kustomComponent:_wrapper.kustomCheckoutView
              dispatchedEvent:[KustomTestFactory eventWithAction:@"load" params:@{ @"key": @"value" }]];

    XCTAssertEqualObjects(_events.firstObject[@"type"], @"topEvent");
    NSDictionary *event = _events.firstObject[@"payload"][@"productEvent"];
    XCTAssertEqualObjects(event[@"action"], @"load");
    NSData *params = [event[@"params"] dataUsingEncoding:NSUTF8StringEncoding];
    XCTAssertEqualObjects([NSJSONSerialization JSONObjectWithData:params options:0 error:nil], @{ @"key": @"value" });
}

- (void)testProductEventWithNullParamDoesNotThrow {
    [self attachEmitter];

    // Latent: iOS SDK 1.0.6 drops nulls from web messages before they get here.
    XCTExpectFailure(@"Known bug: SerializationUtil throws on a null param. Remove this line with the fix.");
    XCTAssertNoThrow([_wrapper kustomComponent:_wrapper.kustomCheckoutView
                               dispatchedEvent:[KustomTestFactory eventWithNullParamWithAction:@"load"]]);
}

- (void)testErrorIsSentAsOnError {
    [self attachEmitter];

    // The SDK's error has no public initializer.
    id error = OCMClassMock(KustomMobileSDKError.class);
    OCMStub([error name]).andReturn(@"name");
    OCMStub([error message]).andReturn(@"message");
    OCMStub([error isFatal]).andReturn(YES);

    [_wrapper kustomComponent:_wrapper.kustomCheckoutView encounteredError:error];

    XCTAssertEqualObjects(_events, (@[ @{
        @"type": @"topError",
        @"payload": @{ @"error": @{ @"name": @"name", @"message": @"message", @"isFatal": @YES } },
    } ]));
}

- (void)testHeightIsSentAsAString {
    [self attachEmitter];

    [_wrapper kustomComponent:_wrapper.kustomCheckoutView resizedToHeight:320];

    XCTAssertEqualObjects(_events, (@[ @{ @"type": @"topResized", @"payload": @{ @"height": @"320" } } ]));
}

@end
