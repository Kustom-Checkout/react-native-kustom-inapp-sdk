package com.kustom.mobile.sdk.reactnative.common;

import org.junit.Assert;
import org.junit.Test;

import java.util.concurrent.atomic.AtomicInteger;

public class WebViewResizeObserverTest {

    @Test
    public void testHeightIsReportedAfterGarbageCollection() {
        AtomicInteger reportedHeight = new AtomicInteger();
        // Nothing else holds the callback, as in an app where R8 removes fields that are never read.
        WebViewResizeObserver observer = new WebViewResizeObserver(
                reportedHeight::set, WebViewResizeObserver.TargetElement.CHECKOUT_CONTAINER);

        System.gc();
        observer.onResized(1074);

        Assert.assertEquals(1074, reportedHeight.get());
    }
}
