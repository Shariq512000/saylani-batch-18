const emails = Array.from(
    { length: 1000 },
    (_, i) => `abc${i + 1}@gmail.com`
);

const apiCall = async (email) => {
    return fetch("http://localhost:5000/send-email", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            subject: email,
            message: email,
        }),
    });
};

await Promise.all(emails.map(email => apiCall(email)));