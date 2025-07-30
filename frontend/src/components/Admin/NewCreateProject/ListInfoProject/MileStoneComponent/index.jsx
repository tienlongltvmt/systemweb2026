// created by vandao 28-03-2022
import React, { memo ,useMemo} from "react";
import { Box } from "@material-ui/core";
import TableForm from "../TableForm/TableForm";
import moment from 'moment';
import { useParams } from "react-router";

const MileStoneComponent = (props) => {
  const { control ,isDisabled ,maxTime ,errors,handleChangeInput,handleChangeSelection} = props;
  const dataAppend = {
    deadline: null, // nullable
    name: null, // nullable
    target: null, // nullable
  };
  const { id } = useParams();
  const isReadOnly = id && !isDisabled 
  const dataFields = useMemo(() => {
    return [
      {
        title: "Tiêu đề",
        minWidth: 250,
        options: {
          type: "input",
          placeholder: id ? '' :  "Điền tiêu đề",
          name: "name",
          isNoLabel: true,
          disabled:isReadOnly,
          handleOnChange:handleChangeInput
        },
        align:'center',
      },
      {
        title: "Mục tiêu",
        minWidth: 250,
        options: {
          type: "input",
          isNoLabel: true,
          placeholder: id ? '' :"Điền mục tiêu",
          name: "target",
          disabled:isReadOnly,
        },
        align:'center',
      },
      {
        title: "Thời gian",
        minWidth: 250,
        options: {
          type: "date",
          required: true,
          requireSignal: true,
          isDisabled:true,
          placeholder: id ? '' : "Chọn deadline",
          name: "deadline",
          isNoLabel: false,
          customPosition:'top',
          minDate:new Date(),
          disabled:isReadOnly,
          maxDate:moment(maxTime,"DD/MM/YYYY HH:mm").format("YYYY-MM-DD"),
          handleChangeDate:handleChangeSelection,
          selectTimeStamp:true,
        },
        align:'center',
      },
      {
        title: "",
        options: {
          type: "delete",
        },
        align:'center',
      },
    ];
  }, [isReadOnly,maxTime]);
  return (
    <Box>
      <TableForm
        control={control}
        dataFields={dataFields}
        dataAppend={dataAppend}
        filedName="milestones"
        isShowAction={!isReadOnly}
        appendName="Cột mốc"
        errors={errors}
        />
    </Box>
    )
};

export default memo(MileStoneComponent);
