import { useDispatch } from "react-redux";
import { getMe, loginApi, registerApi } from "../service/auth.api.js";
import { setError, setLoading, setUser } from "../auth.slice.js";

const useAuth = () => {
  const dispatch = useDispatch();

  const handleRegister = async ({ username, email, password }) => {
    try {
      dispatch(setLoading(true));
      const data = await registerApi({ username, email, password });
    } catch (error) {
      dispatch(setError(error.response?.data?.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogin = async ({ email, password }) => {
    try {
      dispatch(setLoading(true));
      const response = await loginApi({ email, password });
      console.log("From Handle Login:--->",response.data);
      
      dispatch(setUser(response.data));
    } catch (error) {
      dispatch(setError(error.response?.data?.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetMe = async () => {
    try {
      dispatch(setLoading(true));
      const response = await getMe();
      console.log("From handleGetMe:--->",response.data);
      dispatch(setUser(response.data));
    } catch (error) {
      dispatch(setError(error.response?.data?.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    handleRegister,
    handleLogin,
    handleGetMe,
  };
};

export default useAuth;
