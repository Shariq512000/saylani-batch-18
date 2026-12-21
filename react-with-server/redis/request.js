// const apiCall = async () => {
//     const data = await fetch("http://localhost:5000")
// }

// for (let i = 0; i < 1000; i++) {
//     await apiCall()
// }

const apiCall = async () => {
    return fetch("http://localhost:5000")
}

await Promise.all(
    Array.from({ length: 1000 }, () => apiCall())
)