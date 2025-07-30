import { axiosBodyToAPI } from "@services/axiosServices";
import axios from "axios";
import moment from "moment";
import { getTokenAzure } from "./storage";
import { toastFail } from "./utils";

export const ExportExcelAction = (
  paramRequest,
  userInfoAruze,
  API_EXPORT,
  API_DOWNLOAD,
  nameFileDownload,
  setIsLoadingExport,
) => {
  axiosBodyToAPI('POST', API_EXPORT, paramRequest).then(
    response => {
      if (response?.data?.result?.RESULT === "SUCCESS") {
        setIsLoadingExport && setIsLoadingExport(false);
        let report_id = response.data.result?.report_id;
        let paramsForm = new FormData();
        paramsForm.append('login', userInfoAruze?.login);
        paramsForm.append('report_id', report_id)
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        const headers = {
          Authorization: `Bearer ${xAccessToken}`,
          'Content-Type': 'application/json',
        };
        axios({
          url: API_DOWNLOAD,
          method: 'POST',
          data: paramsForm,
          responseType: 'blob', // important
          headers: headers,
        }).then((response) => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.target = "_blank";
          let nameDownload = nameFileDownload + moment(Date.now()).format('DD/MM/YYYY') + '.xlsx';
          link.setAttribute('download', nameDownload); //or any other extension
          document.body.appendChild(link);
          link.click();
          ;
        });
      } else {
        toastFail('Có lỗi xảy ra vui lòng thử lại!');
      }
    }
  ).catch(error => {
    toastFail(error);
  }
  )
}