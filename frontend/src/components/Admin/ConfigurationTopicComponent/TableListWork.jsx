import React, { useState, useEffect } from "react";
import { Typography, Box, Button, Grid } from "@material-ui/core";
import useStyles from "./styles";
import { DatePickerHelper } from "@helpers/index";
import { TableData } from "./TableData";
import HeaderSearchComponent from "./HeaderSearch";
import {
  PageComponent,
  TableCellComponent,
  ProcessLoading,
  TableContainer,
  TableCellDetail,
  TableCellIcon,
} from "@helpers/index";
import { useDropzone } from "react-dropzone";
import {
  acceptFileUpload,
  typeImage,
  iconTypeFile,
} from "@constants/defaultValue";
import { colors } from "@constants/colors";
import { listReceivedWorkDepartmentApi } from "@services/apis/department";
import moment from "moment";
import { set, useForm } from "react-hook-form";
import { ImportantDevices } from "@material-ui/icons";
import { addWorkOptions } from "@constants/defaultValue";

const TableListWork = (props) => {
  const classes = useStyles();
  const {
    userInfo,
    department_id,
    departmentName,
    ChangePageDetail,
    handleDataComment,
    filterWork,
    handleSearch,
  } = props;
  const {
    formState: { errors },
  } = useForm();
  const handleChangePage = (event) => {
    if (event === "configurationTopic") {
      history.push(PATH_ROUTE.configurationTopic);
    }
  };
  const [listSelect, setListSelect] = useState([]);
  const [maxDateCreate, setMaxDateCreate] = React.useState("");
  const [minDeadline, setMinDeadline] = React.useState(new Date());
  const [listColumn, setListColumn] = useState([]);
  const [dataWork, setDataWork] = useState([]);
  const [pagination, setPagination] = useState({
    limit: 10,
    page: 1,
    type: [],
    type_menu: [],
    key_word: "",
  });
  const [totalRecord, setTotalRecord] = useState({
    total: 0,
    totalUrgency: 0,
    totalNotUrgency: 0,
    totalOverdue: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  const { getRootProps, getInputProps, fileRejections } = useDropzone({
    accept: acceptFileUpload,
    onDrop: (acceptedFiles) => {
      handleDataComment(
        "files",
        acceptedFiles.map((file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          })
        )
      );
    },
  });

  useEffect(() => {
    const dataColumn = [];
    columns.map((item) => {
      if (item?.Header) {
        dataColumn.push({
          label: item?.Header,
          value: item?.accessor,
          key: item?.accessor,
        });
      }
    });
    setListSelect(dataColumn);
    setListColumn(dataColumn);
  }, []);

  const handleChooseOptions = (value) => () => {
    const currentIndex = listSelect.findIndex(
      (item) => item?.key == value?.key
    );
    const newChecked = [...listSelect];
    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }
    newChecked.sort(function (a, b) {
      return a?.id - b?.id;
    });
    setListSelect(newChecked);
  };

  useEffect(() => {
    if (department_id) {
      getDataReceivedWork();
    }
  }, [pagination, department_id]);

  async function getDataReceivedWork() {
    setIsLoading(true);
    const data = await listReceivedWorkDepartmentApi({
      ...pagination,
      department_id,
    });
    if (data?.data?.result?.RESULT == "SUCCESS") {
      setDataWork(data?.data?.result?.list_all);
      setTotalRecord({
        total: data?.data?.result?.total_record,
        totalOverdue: data?.data?.result?.count_received_over_due,
        totalUrgency: data?.data?.result?.count_rq_not_done_urgency,
        totalNotUrgency: data?.data?.result?.count_rq_not_done_not_urgency,
      });
      return setIsLoading(false);
    }
    return setIsLoading(false);
  }
  const columns = React.useMemo(() => [
    {
      Header: "Mã",
      accessor: "code",
      Cell: (value) => (
        <TableCellDetail content={value.cell.row.original.code} />
      ),
    },
    {
      Header: "Tên chức năng nhiệm vụ",
      accessor: "name",
      Cell: (value) => (
        <TableCellDetail
          // detailText={value.cell.row.original.name}
          content={value.cell.row.original.name}
          // onClickDetail={() => ChangePageDetail(
          //     value?.cell?.row.original?.id,
          //     value?.cell?.row.original?.flag_approved,
          // )}
        />
      ),
    },
    {
      Header: "Nhóm chức năng",
      accessor: "functional_group",
      Cell: (value) => (
        <TableCellDetail
          detailText={value.cell.row.original.name}
          content={value.cell.row.original.name_request}
          // onClickDetail={() => ChangePageDetail(
          //     value?.cell?.row.original?.id,
          //     value?.cell?.row.original?.flag_approved,
          // )}
        />
      ),
    },
    {
      Header: "Hiệu lực từ",
      accessor: "effect_from",
      Cell: (value) => (
        <TableCellDetail
          content={value.cell.row.original.name}
          onClickDetail={() =>
            ChangePageDetail(
              value?.cell?.row.original?.id,
              value?.cell?.row.original?.flag_approved
            )
          }
        />
      ),
    },
    {
      Header: "Hiệu lực đến",
      accessor: "effect_to",
      Cell: (value) => (
        <TableCellDetail
          content={value.cell.row.original.name}
          onClickDetail={() =>
            ChangePageDetail(
              value?.cell?.row.original?.id,
              value?.cell?.row.original?.flag_approved
            )
          }
        />
      ),
    },
    {
      Header: "Hiệu lực",
      accessor: "effect",
      Cell: (value) => (
        <TableCellDetail
          content={value.cell.row.original.name}
          onClickDetail={() =>
            ChangePageDetail(
              value?.cell?.row.original?.id,
              value?.cell?.row.original?.flag_approved
            )
          }
        />
      ),
      // Cell: (value) => (
      //     <TableCellComponent
      //         isDetailAction
      //         txtTooltip="Xem chi tiết"
      //         onClickDetail={() => handleCloneWork(value.row.original)}
      //         control={<Checkbox
      //                 icon={<img src={borderCheckBox} alt='' />}
      //                 checkedIcon={<img src={iconChecked} alt='' />} />}
      //     />
      // ),
      // minWidth: 150,
    },
    {
      Header: "Hành động",
      accessor: "actions",
      Cell: (value) => (
        <TableCellComponent
          isDetailAction
          txtTooltip="Xem chi tiết"
          onClickDetail={() => handleCloneWork(value.row.original)}
        />
      ),
      minWidth: 150,
    },
  ]);
  const handleChangeDeadline = (date) => {
    const deadlineParent = moment(date).format("YYYY-MM-DD HH:mm:ss");
    setMaxDateCreate(deadlineParent);
  };

  const handleChangeFilterWork = (key, value) => {
    if (key === "page") {
      return setPagination({
        ...pagination,
        page: value,
      });
    }
    if (key == "key_word") {
      return setPagination({
        ...pagination,
        page: 1,
        key_word: value,
      });
    }
  };
  return (
    <div style={{ paddingBottom: 30 }}>
      <PageComponent showAll>
        {/* <HeaderSearchComponent
          handleChangeFilterWork={handleChangeFilterWork}
          filterWork={filterWork}
          handleSearchData={handleSearch}
        /> */}
        {/* <EnhancedTable /> */}
        <TableContainer
          noFillColor
          hiddenFilter
          disableResizeAll
          disableDraggable
          columns={columns}
          pagination={{
            page: filterWork?.page,
            limit: filterWork?.limit,
            total: Array.isArray(dataWork) && dataWork.length > 0 ? dataWork[0]?.count_request : 0,
          }}
          listColumn={listColumn}
          dataList={Array.isArray(dataWork) ? dataWork : []}
          rowsPerPage={null}
          listHideColumns={listSelect}
          hiddenCollapse={true}
          hiddenActionSearch={true}
          checkListItem={listSelect}
          addWorkOptions={addWorkOptions}
          handleChangePage={handleChangePage}
          handleChooseOptions={handleChooseOptions}
          defaultSelectCollapse={filterWork}
          handleChangeFilterWork={handleChangeFilterWork}
          ChangePageDetail={ChangePageDetail}
        />
      </PageComponent>
    </div>
  );
};
export default React.memo(TableListWork);
