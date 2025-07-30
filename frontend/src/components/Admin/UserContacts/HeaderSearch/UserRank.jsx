import ButtonIcon from '@commons/Button/ButtonIcon';
import { getUserInfoAruze } from '@commons/storage';
import { Box, Button, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { getDataRank } from '../actions';
import icons from '@assets/icon';

function UserRank(props) {
    const { dataFilter, setDataFilter, handlerApiCommon, setValue, typeView, setTypeView } = props;
    const [dataRank, setDataRank] = useState([]);
    const login = getUserInfoAruze()?.login;
    const location = useLocation();
    const { state } = location;
    const rankGroupIdDefault = state?.data?.params?.filter_conditions.rank_group_id
        ? state?.data?.params?.filter_conditions.rank_group_id
        : '';
    const [rankId, setRankId] = useState(rankGroupIdDefault);
    const payload = {
        login: login,
        params: {
            limit: 20,
            page: 1,
            filter_conditions: {
                keyword: '',
            },
        },
    };
    // const dataRank = handleDataRank()
    const handleDataRank = async () => {
        const data = await getDataRank(payload);
        setDataRank(data);
    };

    useEffect(() => {
        handleDataRank();
    }, []);
    const handleClick = (value) => {
        let dataConfig;
        dataConfig = {
            ...dataFilter.data.params.filter_conditions,
            rank_group_id: value ? value : '',
        };
        let payload = { ...dataFilter };

        payload.data.params.filter_conditions = dataConfig;
        payload.data.params.page = 1;
        setDataFilter(payload);
        handlerApiCommon(payload);
        setValue('rank_group_id', value);
        setRankId(value);
    };

    return (
        <Box display='flex' justifyContent='space-between'>
            <Box display='flex' style={{ flexWrap: 'wrap' }}>
                <Box
                    style={rankId === '' ? styles.buttonRankActive : styles.buttonRank}
                    onClick={() => handleClick('')}
                >
                    Tất cả
                </Box>
                {Array.isArray(dataRank) && dataRank.length > 0
                    ? dataRank.map((item) => (
                          <Box
                              key={item?.id}
                              style={
                                  rankId && rankId === item.id
                                      ? styles.buttonRankActive
                                      : styles.buttonRank
                              }
                              onClick={() => handleClick(item?.id)}
                          >
                              {item?.name}
                          </Box>
                      ))
                    : null}
            </Box>
            <Box display='flex'>
                <ButtonIcon
                    buttonStyles={{ marginRight: 8 }}
                    onClick={() => setTypeView('grid')}
                    iconSvg={
                        typeView === 'grid' ? icons.contact_grid_active : icons.contact_grid_normal
                    }
                    titleTooltip='Hiển thị lưới'
                />
                <ButtonIcon
                    onClick={() => setTypeView('list')}
                    iconSvg={
                        typeView === 'list' ? icons.contact_list_active : icons.contact_list_normal
                    }
                    titleTooltip='Hiển thị danh sách'
                />
            </Box>
        </Box>
    );
}
const styles = {
    groupButton: {
        textAlign: 'right',
    },
    buttonRank: {
        backgroundColor: '#DCDCDC',
        borderRadius: '25px',
        color: '#222222',
        fontSize: 14,
        fontWeight: 500,
        width: 70,
        padding: '8px 5px 5px 5px',
        textAlign: 'center',
        marginRight: 8,
        cursor: 'pointer',
    },
    buttonRankActive: {
        backgroundColor: '#E0EBFD',
        borderRadius: '25px',
        color: '#2068F6',
        fontSize: 14,
        fontWeight: 500,
        width: 70,
        padding: '8px 5px 5px 5px',
        textAlign: 'center',
        marginRight: 8,
        cursor: 'pointer',
    },
};
export default UserRank;
