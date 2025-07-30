import React, { memo ,useEffect,useMemo, useState } from "react";
import { Box } from "@material-ui/core";
import TableForm from "../TableForm/TableForm";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import { commonApi } from "@services/apis/common";
import { getUserInfoAruze } from "@commons/storage";
import { toastFail } from "@commons/utils";

const SubordinateProject = (props) => {
  const { control } = props;
  const { id } = useParams();
  const [dataView,setDataView] = useState([]);
  const [isLoading,setIsLoading] = useState(false);
  const login = getUserInfoAruze()?.login;
  const dataAppend = {
    employee_id: null,
    employee_role: null,
    employee_department: null,
    employee_email: "",
  };
  const detailCommon = useSelector((state) => state.common.dataDetail);
  const dataFields = useMemo(() => {
    return [
      {
        title: "Mã dự án",
        minWidth: 150,
        name:'code',
      },
      {
        title: "Tên dự án",
        name:'name',
        minWidth: 200,
      },
      {
        title: "Giám đốc",
        name:'director_id',
        minWidth: 150,
      },
      {
        title: "Quản lý",
        name:'manager_id',
        minWidth: 150,
      },
      {
        title: "Ngày bắt đầu dự kiến",
        name:'estimate_start_date',
        minWidth: 200,
      },
      {
        title: "Ngày kết thúc dự kiến",
        name:'estimate_end_date',
        minWidth: 200,
      },
      {
        title: "Ngày bắt đầu thực tế",
        name:'actual_start_date',
        minWidth: 200,
      },
      {
        title: "Ngày kết thúc thực tế",
        name:'actual_end_date',
        minWidth: 200,
      },
      {
        title: "Trạng thái",
        name:'state',
        minWidth: 150,
      },
    ];
  }, []);
  const { DATA = {} } = detailCommon
  const { child_projects = [ ] } = DATA
  return (
    <Box>
      <TableForm
        dataFields={dataFields}
        control={control}
        dataAppend={dataAppend}
        filedName=""
        isShowAction={false}
        dataView={child_projects?.length > 0 ? child_projects : []}
      />
    </Box>
  );
};

export default memo(SubordinateProject);
