package org.talktoai.zeroone;

import static org.junit.Assert.*;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.xml.parsers.DocumentBuilderFactory;
import org.junit.Test;
import org.w3c.dom.Document;

/** Run after the production web build and Capacitor sync. No Android device required. */
public class PackagedAssetsTest {
    private static final Path MAIN = Path.of("src/main").toAbsolutePath().normalize();
    private static final Path ASSETS = MAIN.resolve("assets");
    private static final Path WEB = ASSETS.resolve("public");

    private static String readText(Path path) throws IOException {
        return new String(Files.readAllBytes(path), StandardCharsets.UTF_8);
    }

    @Test
    public void offlineEntryLoadsLocalBundledCode() throws Exception {
        String page = readText(WEB.resolve("index.html"));
        Matcher bundle = Pattern.compile("src=\"\\./(assets/index-[A-Za-z0-9_-]+\\.js)\"").matcher(page);
        assertTrue("Run the production web build and cap sync android", bundle.find());
        String main = readText(WEB.resolve(bundle.group(1)));
        Matcher panel = Pattern.compile("(V14Panel-[A-Za-z0-9_-]+\\.js)").matcher(main);
        assertTrue("Missing V14 inspector import", panel.find());
        Path module = WEB.resolve("assets").resolve(panel.group(1));
        assertTrue("The V14 panel must load from the installed assets", Files.size(module) > 0);
        assertTrue("The offline list tool is missing", readText(module).contains("Check a list of V14 words"));
        assertTrue(Files.isRegularFile(WEB.resolve("offline.html")));
    }

    @Test
    public void packagedBridgeRespectsDisplayInsetsAndLocalOrigin() throws Exception {
        String config = readText(ASSETS.resolve("capacitor.config.json")).replaceAll("\\s+", "");
        assertTrue(config.contains("\"appId\":\"org.talktoai.zeroone\""));
        assertTrue(config.contains("\"adjustMarginsForEdgeToEdge\":\"auto\""));
        assertTrue(config.contains("\"allowMixedContent\":false"));
        assertTrue(config.contains("\"androidScheme\":\"https\""));
        assertFalse("A release cannot depend on a development server", config.contains("\"url\":"));
    }

    @Test
    public void appKeepsNetworkSecurityPolicy() throws Exception {
        DocumentBuilderFactory xml = DocumentBuilderFactory.newInstance();
        xml.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        Document manifest = xml.newDocumentBuilder().parse(MAIN.resolve("AndroidManifest.xml").toFile());
        var app = manifest.getElementsByTagName("application").item(0).getAttributes();
        assertEquals("false", app.getNamedItem("android:usesCleartextTraffic").getNodeValue());
        assertEquals("@xml/network_security_config", app.getNamedItem("android:networkSecurityConfig").getNodeValue());
        Document policy = xml.newDocumentBuilder().parse(MAIN.resolve("res/xml/network_security_config.xml").toFile());
        var base = policy.getElementsByTagName("base-config").item(0).getAttributes();
        assertEquals("false", base.getNamedItem("cleartextTrafficPermitted").getNodeValue());
    }
}
