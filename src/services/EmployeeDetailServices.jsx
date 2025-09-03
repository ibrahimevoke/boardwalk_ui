import { USERNAME, PASSWORD } from "../constants/constants";
import axiosConfig from "./Config/HttpCommon";
import { getBotUrl, API_CONFIG } from "./Config/ApiConfig";

export const initUser = async (email) => {
  try {
    const response = await axiosConfig({
      method: "post",
      data: {
        emailAddress: email,
      },
      headers: {
        Authorization: `Basic ${btoa(`${USERNAME}:${PASSWORD}`)}`,
        contentType: "application/json",
      },
      url: getBotUrl('/hr_agent/init_user'),
    });
    if (response && response?.data && response?.status === 200) {
      const data = response.data;
      return data;
    }
  } catch (error) {
    console.log(error.response?.data?.error);
  }
};

export const getUserId = async (email) => {
  try {
    const response = await axiosConfig({
      method: "post",
      data: {
        emailAddress: email,
      },
      headers: {
        Authorization: `Basic ${btoa(`${USERNAME}:${PASSWORD}`)}`,
        contentType: "application/json",
      },
      url: getBotUrl('/sf_agent/get_email'),
    });
    if (response && response?.data && response?.status === 200) {
      const data = response.data;
      return data;
    }
  } catch (error) {
    console.log(error.response?.data?.error);
  }
};
