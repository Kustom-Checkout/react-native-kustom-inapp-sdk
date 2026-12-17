package com.kustom.mobile.sdk.reactnative.common.ui;

import android.content.Context;
import android.util.AttributeSet;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.ReactApplicationContext;

public class WrapperView<T extends View> extends FrameLayout {

    private T view;

    private final Runnable layoutInPlace = () -> {
        measure(
                MeasureSpec.makeMeasureSpec(getWidth(), MeasureSpec.EXACTLY),
                MeasureSpec.makeMeasureSpec(getHeight(), MeasureSpec.EXACTLY)
        );
        layout(getLeft(), getTop(), getRight(), getBottom());
    };

    public WrapperView(@NonNull Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
    }

    public WrapperView(ReactApplicationContext context, AttributeSet attrs, T view) {
        super(context, attrs);
        this.view = view;
        ViewGroup.LayoutParams layoutParams = new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
        addView(view, layoutParams);
    }

    /**
     * React Native sizes this view but ignores layout requests from inside it, so size changes
     * the SDK makes to its own views would never be applied.
     */
    @Override
    public void requestLayout() {
        super.requestLayout();
        // Null while the superclass constructor runs.
        if (layoutInPlace != null) {
            removeCallbacks(layoutInPlace);
            post(layoutInPlace);
        }
    }

    public T getView() {
        return view;
    }
}
