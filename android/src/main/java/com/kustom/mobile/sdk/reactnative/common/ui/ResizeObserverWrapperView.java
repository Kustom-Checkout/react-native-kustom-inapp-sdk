package com.kustom.mobile.sdk.reactnative.common.ui;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.AttributeSet;
import android.util.TypedValue;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.ReactApplicationContext;
import com.kustom.mobile.sdk.reactnative.common.WebViewResizeObserver;

public class ResizeObserverWrapperView<T extends ViewGroup> extends WrapperView<T> {

    public interface OnResizedListener<T extends ViewGroup> {
        void onResized(ResizeObserverWrapperView<T> resizeObserverWrapperView, int newHeight);
    }

    private WebViewResizeObserver webViewResizeObserver;
    private final Handler handler = new Handler(Looper.getMainLooper());

    public ResizeObserverWrapperView(@NonNull Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
    }

    public ResizeObserverWrapperView(ReactApplicationContext context, AttributeSet attrs, T view) {
        super(context, attrs, view);
    }

    public void initiateWebViewResizeObserver(WebViewResizeObserver.TargetElement targetElement, OnResizedListener<T> onResizedListener) {
        // Held strongly: a weak reference lets the height get lost, as R8 removes fields that are only written.
        this.webViewResizeObserver = new WebViewResizeObserver(value -> {
            onResizedListener.onResized(this, value);
            int height = convertDpToPx(value);
            for (int i = 0; i < getChildCount(); i++) {
                View view = getChildAt(i);
                setViewHeight(view, height);
                setViewHeight(findWebView(getView()), height);
            }
        }, targetElement);
    }

    private void setViewHeight(View view, int heightInPx) {
        if (view == null || heightInPx < 0) {
            return;
        }
        handler.post(() -> {
            ViewGroup.LayoutParams layoutParams = view.getLayoutParams();
            if (layoutParams != null) {
                layoutParams.height = heightInPx;
            } else {
                layoutParams = new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, heightInPx);
            }
            view.setLayoutParams(layoutParams);
        });
    }

    private int convertDpToPx(int value) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics());
    }

    public void addJavascriptInterfaceToWebView() {
        WebView webView = findWebView(getView());
        if (webView != null && webViewResizeObserver != null) {
            webViewResizeObserver.addJavascriptInterface(webView);
        }
    }

    public void injectListenerToWebView() {
        WebView webView = findWebView(getView());
        if (webView != null && webViewResizeObserver != null) {
            webViewResizeObserver.injectListener(webView);
        }
    }

    @Nullable
    private WebView findWebView(T view) {
        if (view == null) {
            return null;
        }
        for (int i = 0; i < view.getChildCount(); i++) {
            View child = view.getChildAt(i);

            if (child instanceof WebView) {
                return (WebView) child;
            }
        }
        return null;
    }
}
