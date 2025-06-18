import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { fetchCurrentUser } from "../services/auth";
import { addUser } from "../store/slices/userSlice";


export const useCurrentUser = () => {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const navigate = useNavigate();
  

  const getCurrentUser = async () => {
    try {
      if (!user) {
        const fetchedUser = await fetchCurrentUser();

        dispatch(addUser(fetchedUser));
        navigate("/")
      }
    } catch (error) {
      if (error.response.request.status === 401) {
        navigate("/login");
      }
    }
  };
  useEffect(() => {
    getCurrentUser();
  }, [user, dispatch, navigate]);
};