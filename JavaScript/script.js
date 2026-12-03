
const actions = {
    "send-contact": function (event) {
        event.preventDefault();

        const form = event.target;
        const name = form.elements.namedItem("namn").value;
        const phone = form.elements.namedItem("Telefon").value;
        const email = form.elements.namedItem("Email").value;

        const message = document.querySelector(
            '[data-js-target="contact-info"]'
        );

        message.textContent =
            `Tack ${name}! Dina kontaktuppgifter har registrerats.`;

        console.log("Kontaktuppgifter:", {
            name: name,
            phone: phone,
            email: email
        });
    }
};

// Gemensam event listener för formulärets actions
document.addEventListener("submit", function (event) {
    const submitter = event.submitter;

    if (!submitter) {
        return;
    }

    const actionName = submitter.dataset.jsAction;
    const action = actions[actionName];

    if (typeof action === "function") {
        action(event);
    }
});
