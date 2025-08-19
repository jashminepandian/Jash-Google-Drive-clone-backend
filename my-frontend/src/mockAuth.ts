// src/mockAuth.ts
export const registerUser = (email: string, password: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem("users") || "{}");
      if (users[email]) {
        reject(new Error("User already exists"));
      } else {
        users[email] = { password };
        localStorage.setItem("users", JSON.stringify(users));
        resolve();
      }
    }, 500);
  });
};

export const loginUser = (email: string, password: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem("users") || "{}");
      if (users[email] && users[email].password === password) {
        resolve("mock-token");
      } else {
        reject(new Error("Invalid credentials"));
      }
    }, 500);
  });
};
