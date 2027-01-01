import axios from "axios";
const axiosInstance = axios.create({
  baseURL: `http://localhost:3000/api/auth`,
  withCredentials: true,
});

export const registerApi = async ({ username, email, password }) => {
  const response = await axiosInstance.post(`/register`, {
    username,
    email,
    password,
  });
  return response.data
};


export const loginApi = async({email, password })=>{
    const response = await axiosInstance.post("/login",{email,password})
    return response.data
}

export const getMe = async()=>{
    const response = await axiosInstance.get("/get-me")
    return response.data
}