import React, { useState } from 'react';
import { Box } from "@material-ui/core";

import MainLayout from "@commons/MainLayout";
import Header from './Header';
import Filter from './Filter';
import TableTargetAllocation from './TableTargetAllocation';
import Footer from './Footer';

import './index.scss';

export default function TargetAllocation() {
    const [listKPI, setListKPI] = useState([
        {
            "objective_month_item_id": 129,
            "objective_month_item_name": "Mục tiêu tháng 1_01_update",
            "objective_month_item_code": "MTT01_01",
            "kpi_assign_data": [
                {
                    "kpi_id": {
                        "id": 2,
                        "kpi_code": "kpi6-update1",
                        "kpi_name": "kpi6-update",
                        "formula": "Lớn hơn 25_update",
                        "frequency": "Hằng tháng_update",
                        "ratio": 23.0,
                        "kpi_type": "negative",
                        "kpi_category": {
                            "id": 2,
                            "name": "category 10-update",
                            "code": "c10-update",
                            "valid_from": "2025-09-09",
                            "valid_to": "2025-09-18",
                            "active": false
                        },
                        "kpi_unit": {
                            "id": 3,
                            "name": "uom 2", // DVT
                            "valid_from": "2025-09-08",
                            "valid_to": "2025-09-12",
                            "active": false
                        },
                        "valid_from": "2025-09-24",
                        "valid_to": "2025-09-25",
                        "active": true
                    },
                    "assign_ratio": 1.0,
                    "assign_amount": 2.0,
                    "amount": 3.0
                }
            ]
        }
    ]);

    const [employees, setEmployees] = useState([
        {
            "id": 22124,
            "name": "An Thị Tú Anh",
            "code": "VPHN_7322",
            "is_manager": true,
            "position": {
                "id": 6,
                "name": "Giám đốc khối Công nghệ thông tin",
                "code": "70000016"
            }
        },
        {
            "id": 22110,
            "name": "Chu Minh Châu",
            "code": "KTXVN_0015",
            "is_manager": false,
            "position": {
                "id": 5,
                "name": "Chuyên viên phát triển",
                "code": "70000025"
            }
        }
    ]);

    return (
        <MainLayout>
            <Box className='target-allocation'>
                <Header title="Phân bổ chỉ tiêu" />

                <Filter />

                <Box className='wrap-content'>
                    <Box className='wrap-table'>
                        <TableTargetAllocation
                            listKPI={listKPI}
                            employees={employees}
                        />

                        <Footer />
                    </Box>
                </Box>
            </Box>
        </MainLayout>
    )
}