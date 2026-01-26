const emailEl = document.getElementById("email");
const copyBtn = document.getElementById("copyEmailBtn");
const lastUpdateEl = document.getElementById("lastUpdate");

lastUpdateEl.textContent = new Date().toLocaleString();

copyBtn.addEventListener("click", async () => {
    const email = emailEl?.textContent?.trim() || "";
    if (!email) return;

    try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => (copyBtn.textContent = "Copy email"), 1200);
    } catch {
        copyBtn.textContent = "Copy failed";
        setTimeout(() => (copyBtn.textContent = "Copy email"), 1200);
    }
});
