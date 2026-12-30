package org.talktoai.zeroone;

import static org.junit.Assert.*;

import android.content.Context;
import android.content.Intent;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.InputStream;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class MobileIdentityTest {
    @Test
    public void installedAppHasExpectedLauncherAndOfflineAssets() throws Exception {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        String id = app.getPackageName();
        assertTrue(id.equals("org.talktoai.zeroone") || id.equals("org.talktoai.zeroone.debug"));
        assertTrue(app.getApplicationInfo().targetSdkVersion >= 36);
        Intent launch = app.getPackageManager().getLaunchIntentForPackage(id);
        assertNotNull(launch);
        assertNotNull(launch.getComponent());
        assertEquals("org.talktoai.zeroone.MainActivity", launch.getComponent().getClassName());
        for (String path : new String[]{"public/index.html", "public/offline.html", "capacitor.config.json"}) {
            try (InputStream asset = app.getAssets().open(path)) {
                assertTrue(path, asset.read() != -1);
            }
        }
    }
}
