// Visit count for factory.333.eco. The estate beacon at thonly.org/api/track.
// No Cloudflare Web Analytics token yet: that token belongs to one zone, and this host does not have its own.
// No-ops on local hosts so development does not emit network errors.
(function () {
    var h = location.hostname;
    if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]" || h === "" || h.endsWith(".local") || location.protocol === "file:") return;

    var ENDPOINT = "https://thonly.org/api/track";
    var deviceId;
    try {
        deviceId = localStorage.getItem("ma-device");
        if (!deviceId) {
            deviceId = crypto.randomUUID();
            localStorage.setItem("ma-device", deviceId);
        }
    } catch (e) { deviceId = "anon"; }
    var admin = /(?:^|;\s*)ma-admin=1(?:;|$)/.test(document.cookie);
    try {
        if (location.hash === "#ma-admin") {
            localStorage.setItem("ma-admin", "1");
            history.replaceState(history.state, "", location.pathname + location.search);
        }
        if (localStorage.getItem("ma-admin") === "1") admin = true;
    } catch (e) {}
    function post(event, data) {
        try {
            fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    event: event,
                    data: data,
                    deviceId: deviceId,
                    location: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    wd: navigator.webdriver === true,
                    admin: admin
                }),
                keepalive: true
            }).catch(function () {});
        } catch (e) {}
    }
    post("page_view", { path: location.pathname, ref: document.referrer });
})();
