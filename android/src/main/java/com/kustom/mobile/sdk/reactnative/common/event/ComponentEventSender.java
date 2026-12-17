package com.kustom.mobile.sdk.reactnative.common.event;

import android.os.Handler;
import android.os.Looper;
import android.view.View;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.common.MapBuilder;
import com.facebook.react.uimanager.UIManagerHelper;
import com.facebook.react.uimanager.events.EventDispatcher;
import com.kustom.mobile.sdk.reactnative.common.ui.WrapperView;

import java.util.Collection;
import java.util.Map;

public abstract class ComponentEventSender<T extends View> {
    private final Map<T, EventDispatcher> viewToDispatcher;

    protected ComponentEventSender(@NonNull final Map<T, EventDispatcher> viewToDispatcher) {
        this.viewToDispatcher = viewToDispatcher;
    }

    protected void postEvent(@Nullable EventDispatcher eventDispatcher, @NonNull ComponentEvent event) {
        if (eventDispatcher != null) {
            eventDispatcher.dispatchEvent(event);
        }
    }

    protected ComponentEvent createEvent(@Nullable View view, @NonNull String eventName, @Nullable WritableMap params) {
        T viewReference = getView(view);
        if (viewReference == null) {
            return null;
        }
        return new ComponentEvent(viewReference.getId(), eventName, params);
    }

    protected void postEventForView(@Nullable View view, @NonNull String eventName, @Nullable WritableMap params) {
        // The map is a WeakHashMap that the view manager changes on the main thread, and some events,
        // such as the web view's height, arrive on a background thread.
        if (Looper.myLooper() != Looper.getMainLooper()) {
            new Handler(Looper.getMainLooper()).post(() -> postEventForView(view, eventName, params));
            return;
        }
        T viewReference = getView(view);
        if (viewReference != null) {
            EventDispatcher eventDispatcher = UIManagerHelper.getEventDispatcherForReactTag((ReactContext) viewReference.getContext(), viewReference.getId());
            postEvent(eventDispatcher, createEvent(viewReference, eventName, params));
        }
    }

    @Nullable
    private T getView(@Nullable View view) {
        if (view == null) {
            return null;
        }
        for (T reference : viewToDispatcher.keySet()) {
            if (reference != null && reference == view) {
                return reference;
            }
            if (reference instanceof WrapperView) {
                View wrappedView = ((WrapperView) reference).getView();
                if (wrappedView == view) {
                    return reference;
                }
            }
        }
        return null;
    }

    public Map<String, Object> getExportedCustomDirectEventTypeConstants() {
        MapBuilder.Builder<String, Object> builder = MapBuilder.builder();
        Collection<String> eventNames = getCallbackEventNames();
        for (String eventName : eventNames) {
            builder.put(eventName, MapBuilder.of("registrationName", eventName));
        }
        return builder.build();
    }

    public abstract Collection<String> getCallbackEventNames();
}
