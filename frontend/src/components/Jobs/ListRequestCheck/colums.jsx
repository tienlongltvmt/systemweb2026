import { convertDateStringToLocal } from "@constants/shared";
import React from "react";
import { BoxStatus } from "../CreateRequestCheck/StatusRequestCheck";

export const TypeTable = {
    tree: 'tree',
    flat: 'flat'
}

export const columns =
    [
        {
            id: 2,
            title: 'ma_yeu_cau',
            key: 'code',
            minWidth: 150,
            render:(row) => {
                return <>{row?.name}</>
            }
        },
        {
            id: 3,
            title: 'nguoi_yeu_cau',
            key: 'name',
            minWidth: 190,
            render:(row) => {
                return <>{row?.create_uid?.name}</>
            }
        },
        {
            id: 4,
            title: 'trang_thai_phe_duyet',
            key: 'state',
            minWidth: 200,
            render:(row) => {
                return <BoxStatus status ={row?.status}/>
            }
        },
        {
            id: 5,
            title: 'so_buoc_phe_duyet',
            key: 'type',
            minWidth: 200,
            render:(row) => {
                return <>{row?.approved_step ?? ''}</>
            }
        },
        {
            id: 6,
            title: 'yeu_cau_goc',
            key: 'level',
            minWidth: 250,
            render:(row) => {
                return <>{row?.root_tracking?.name || ''}</>
            }
        },
        {
            id: 13,
            title: 'ngay_tao',
            key: 'create_date',
            minWidth: 250,
            render:(row) => {
                return <>{convertDateStringToLocal(row?.create_date)}</>
            }
        },
    ];