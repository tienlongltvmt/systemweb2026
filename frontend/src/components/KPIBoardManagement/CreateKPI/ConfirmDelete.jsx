import React from 'react';
import { Typography, Box } from '@material-ui/core';
import { icons } from "@assets/index";
import CommonDialog from '@newCommon/Dialog';

export default function ConfirmDelete(props) {
    const {open, onClose, onDeleteAssign} = props;

    const handleCloseDialogDelete = () => {
        onClose && onClose();
    }

    const handleDeleteAssign = () => {
        onDeleteAssign && onDeleteAssign();
    }

    return (
        <CommonDialog
            open={open}
            onClose={handleCloseDialogDelete}
            nameDialog=""
            title="Thông báo"
            icon={icons?.bigNoti}
            maxWidth="xs"
            paddingTitle="16px 16px 0 16px"
            contentPadding="0"
            actionsPadding="0 24px 20px 24px"
            titleStyle={{ margin: "20px 0 10px 0" }}
            primaryButton={{
                text: "Xoá",
                variant: "contained",
                onClick: handleDeleteAssign,
                width: "128px",
            }}
            secondaryButton={{
                text: "Không",
                variant: "outlined",
                onClick: handleCloseDialogDelete,
                width: "128px",
            }}
        >
            <Box style={{ textAlign: "center" }}>
                <Typography
                    style={{
                        color: "#151515",
                        fontSize: "16px",
                        fontWeight: 400,
                        marginBottom: "16px",
                    }}
                >
                    Bạn xác nhận muốn xóa bảng giao?
                </Typography>
            </Box>
        </CommonDialog>
    )
}
