import Axios from "axios";
import { API_CONFIG } from "./ApiConfig";

const axiosConfig = Axios.create({
  baseURL: API_CONFIG.BOT_BASE_URL + "/",
});

export default axiosConfig;
