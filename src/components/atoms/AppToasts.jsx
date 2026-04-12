import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { baseToastConfig } from "../../constants/appConstants.js";

const toastClassName = ({ defaultClassName } = {}) =>
  `${defaultClassName ?? ""} ios-toast`;
const toastBodyClassName = ({ defaultClassName } = {}) =>
  `${defaultClassName ?? ""} ios-toast-body`;
const toastProgressClassName = ({ defaultClassName } = {}) =>
  `${defaultClassName ?? ""} ios-toast-progress`;

const AppToasts = () => {
  return (
    <ToastContainer
      position={baseToastConfig.position}
      autoClose={baseToastConfig.autoClose}
      transition={Slide}
      newestOnTop
      closeOnClick
      pauseOnHover={false}
      pauseOnFocusLoss={false}
      draggable={false}
      hideProgressBar={baseToastConfig.hideProgressBar}
      toastClassName={toastClassName}
      bodyClassName={toastBodyClassName}
      progressClassName={toastProgressClassName}
    />
  );
};

export default AppToasts;
