
/* ==========================================
   BECU KIDS FASHION - SIGNUP JAVASCRIPT
========================================== */

// Password visibility
document.querySelectorAll(".password-toggle").forEach(button => {

    button.addEventListener("click", function () {

        const targetId = this.dataset.target;
        const passwordInput = document.getElementById(targetId);
        const icon = this.querySelector("i");

        if (!passwordInput || !icon) return;

        if (passwordInput.type === "password") {

            passwordInput.type = "text";
            icon.classList.replace("bi-eye", "bi-eye-slash");

        } else {

            passwordInput.type = "password";
            icon.classList.replace("bi-eye-slash", "bi-eye");

        }

    });

});


// Confirm password validation
const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", function (event) {

        const password1 = document.getElementById("password1").value;
        const password2 = document.getElementById("password2").value;

        if (password1 !== password2) {

            event.preventDefault();

            alert("Passwords do not match. Please try again.");

            document.getElementById("password2").focus();

        }

    });

}
