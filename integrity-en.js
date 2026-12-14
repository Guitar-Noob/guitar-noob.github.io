"use strict";
const picker = document.querySelector("#installer");
if (picker) {
  const output = document.querySelector("#verification");
  const expected = document.querySelector("#digest").textContent.trim();
  const size = 411745022;
  picker.addEventListener("change", async () => {
    const file = picker.files[0];
    output.className = "";
    output.textContent = "";
    if (!file) return;
    if (file.size !== size) {
      output.textContent = "The file size does not match the official 1.1.0 build.";
      output.className = "fail";
      return;
    }
    if (!globalThis.crypto?.subtle) {
      output.textContent = "Verification requires HTTPS.";
      return;
    }
    picker.disabled = true;
    output.textContent = "Calculating SHA-256…";
    try {
      const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      const actual = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
      output.className = actual === expected ? "pass" : "fail";
      output.textContent = actual === expected ? "The SHA-256 matches the 1.1.0 build." : "The SHA-256 does not match. This is a different file.";
    } catch {
      output.textContent = "Could not read the file. Try again.";
    } finally {
      picker.disabled = false;
    }
  });
}
const copy = document.querySelector("#copy-digest");
if (copy) copy.addEventListener("click", async () => {
 const status = document.querySelector("#copy-result");
 try { await navigator.clipboard.writeText(document.querySelector("#digest").textContent.trim()); status.textContent = "Checksum copied."; }
 catch { status.textContent = "Select the checksum and copy it manually."; }
});