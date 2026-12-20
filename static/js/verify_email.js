
const verificationInput = document.getElementById("verification_code");

if (verificationInput) {

    verificationInput.addEventListener("input", function () {

        this.value = this.value.replace(/\D/g, "").slice(0, 6);

    });

    verificationInput.focus();
}
