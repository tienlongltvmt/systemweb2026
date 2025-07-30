import ActiveBoxComponent from "@commons/ActiveBoxComponent";
import { convertDateStringToLocal } from "@constants/shared";
import { Box, Checkbox, Typography } from "@material-ui/core";
import React from "react";

export const columns = [
  {
    id: 1,
    title: "Mã công ty",
    key: "company_code",
    minWidth: 150,
    render: (row) => {
      return <Box>{row?.company_code}</Box>;
    },
  },
  {
    id: 2,
    title: "Mã chi nhánh",
    key: "business_place_code",
    minWidth: 150,
    render: (row) => {
      return <Box>{row?.business_place_code}</Box>;
    },
  },
  {
    id: 3,
    title: "Tên công ty",
    key: " name",
    minWidth: 250,
    render: (row) => {
      return <Box>{row?.name}</Box>;
    },
  },
  {
    id: 4,
    title: "Tổng thầu",
    key: " name",
    minWidth: 150,
    render: (row) => {
      return (
        <Box>
          <Checkbox checked={row?.is_contractor} readOnly={true} />
        </Box>
      );
    },
  },
  {
    id: 5,
    title: "Trạng thái hiệu lực",
    key: "statusActive",
    minWidth: 170,
    render: (row) => {
      return (
        <ActiveBoxComponent active={row?.active}/>
      );
    },
  },
  {
    id: 6,
    title: "Ngày đồng bộ",
    key: "statusSynchoniz",
    minWidth: 150,
    render: (row) => {
      return (
        <Box>
          {row?.last_sync_systemz_date
            ? convertDateStringToLocal(row?.last_sync_systemz_date)
            : false}
        </Box>
      );
    },
  },
];
