(() => {
const token = new URLSearchParams(window.location.search).get("ct") || "";
const shared = /^(?:f[1-9][0-9]?-a[1-9][0-9]{0,2}[a-z]?-(?:ig|fb|us)|org-(?:ig|fb|yt)|org-ig-st-(?:start|family|flag|math|english|robot|riddle))$/;
document.querySelectorAll("a[data-campaign-app]").forEach((link) => {
const app = link.dataset.campaignApp;
const own = new RegExp(`^${app}-(?:ig|fb)$`);
if (token.length > 30 || !(shared.test(token) || own.test(token))) return;
link.href = `https://apps.apple.com/app/apple-store/id${link.dataset.appId}?pt=129321414&ct=${token}&mt=8`;
});
})();
