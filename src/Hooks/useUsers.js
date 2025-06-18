import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../Api/api";
import { setUsers } from "../store/slices/usersSlice";

export default function useUsers() {
  const dispatch = useDispatch();

  const users = useSelector((store) => store.users);

  const allUsers = async () => {
    const res = await api.get("/users/");

    dispatch(setUsers(res.data.data));
  };

  useEffect(() => {
    allUsers();
  }, [dispatch, users]);
}
