import React , { useState , useEffect } from 'react';
import DiaLogActive from './DialogActive';
import DialogUnActive from './DialogUnActive';
import ButtonBase from '@components/MasterData/ButtonBase';
import useStyles from './styles';
import ImportFile from "@commons/share/ImportFile";
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { toastFail } from '@commons/utils';
import axios from 'axios';
import moment from 'moment';

const Action = (props) => {
    const { onGoCreate, selected, getListWorkFlow, setSelected ,filterWork} = props;

    const classes = useStyles();
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    const [statusImport, setStatusImport] = useState('');

    useEffect(() => {
        if (statusImport === 'success') {
            getListWorkFlow()
        }
    }, [statusImport])

    async function handExportExcell() {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login)
        const params = {
            filter_conditions: {
                active:filterWork?.filter_conditions?.active?.value ?? undefined,
                keyword:filterWork?.filter_conditions?.keyword ?? '',
                ids:selected?.length > 0  ? selected.map(item => +item) : [],
            }
        }
        formData.append('params', JSON.stringify(params))

        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/bas.attribute/export_bas_attribute`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        }).then(r => {
            if(r?.data?.RESULT === "ERROR"){
                toastFail(r?.data?.MESSAGE ??'Đã có lỗi xảy ra khi tải file xuống')
            }
            if(r.data){
                const url = window.URL.createObjectURL(new Blob([r.data]));
                const link = document.createElement('a');
                link.href = url;
                link.target = "_blank";
                link.setAttribute('download', `Danh sách thuộc tính ${moment(Date.now()).format('DD/MM/YYYY')}.xlsx`);
                document.body.appendChild(link);
                link.click();
                setLoadingExportExcell(false);
            }
            })
            .catch(err => {
                toastFail('Đã có lỗi xảy ra khi tải file xuống')
            }).finally(() => {
                setLoadingExportExcell(false);
            })
        }
    const onClickDownload = () => {
            const API_END_POINT = process.env.URL_API.substring(
                0,
                process.env.URL_API.length - 3
            );
            const FILE_DOWNLOAD = API_END_POINT + 'ai_masterdata_importer/static/import_template/bas_attribute_import.xlsx';
            window.open(FILE_DOWNLOAD);
    }
    return (
        <div className={classes.groupAction}>
            <ButtonBase title="Tạo mới" onClick={onGoCreate} />
            <ButtonContainer
                        onClick={onClickDownload}
                        style={{ backgroundColor: '#D8D8D8', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginRight: 8 }}
                        title='Tải tệp mẫu' />
            <ImportFile
                urlImport={`${API_END_POINT}/v2/common/import/bas.attribute/import_bas_attribute`}
                urlError={`${API_END_POINT}/v2/download_file_import_error`}
                statusImport={statusImport}
                setStatusImport={setStatusImport}
                title="Import excel"
            />
            <ButtonContainer
                isLoading={loadingExportExcell}
                onClick={handExportExcell}
                style={{ backgroundColor: '#D8D8D8', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginRight: 8 }}
                title="Xuất excel"
            />
            <DiaLogActive selected={selected} reset={getListWorkFlow} setSelected={setSelected} />
            <DialogUnActive selected={selected} reset={getListWorkFlow} setSelected={setSelected} />
        </div>
    );
};

export default Action;
