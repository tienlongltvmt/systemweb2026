import React, { useCallback, useEffect, useState } from 'react';
import TopicTreeSelect from '@commons/share/TopicTreeSelect';
import { t } from 'i18next';
import { isEmpty, get, uniqBy } from 'lodash';
import { getListThemeGroupByApi } from '@services/apis/theme';

const getTotalPage = (total, limit) => {
    let count_page = Math.floor(total / limit);
    if (Math.floor(total % limit) > 0) {
        count_page += 1;
    }
    return count_page > 0 ? count_page : 1;
};

const NewTopicTreeSelect = (props) => {
    const 
      { errors, typeMenu, serviceId, name,styleLabel, textFieldStyle, require = true, typeProps = false, countByChildren, checkConfigRequestRule = true, ...rest }
     = props;
    const [data, setData] = useState([]);
    const [isLoadMore, setLoadMore] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        limit: 200,
    });
    const [keySearch, setKeySearch] = useState('');
    const [isSearch, setIsSearch] = useState(false);
    const [dataSearch, setDataSearch] = useState(null);
    const onChangeSearch = ({ inputValue }) => {
        if (!isEmpty(inputValue)) {
            setIsSearch(true);
            setKeySearch(inputValue);
        }
        if (isEmpty(inputValue)) {
            setIsSearch(false);
            setDataSearch(null);
            setKeySearch('');
        }
    };

    const fetchData = async (data) => {
        setLoadMore(true);

        const payload = {
            type_menu: typeMenu,
            service_ids: typeProps ? [] : [serviceId?.id],
            limit: 200,
            check_config_request_rule: checkConfigRequestRule,
            ...data,
        };
        const res = await getListThemeGroupByApi(payload);
        const { RESULT = '', list_type = [], total_record = 0 } = res?.data?.result;
        if (RESULT === 'SUCCESS') {
            setData((prev) => uniqBy([...prev, ...list_type], 'id'));
            setPagination((prev) => ({ ...prev, total: total_record }));
        }
        setLoadMore(false);
    };
    useEffect(() => {
        if (serviceId?.id) {
            const p = { ...pagination, page: 1 };
            setPagination(p);
            setData([]);
            fetchData(p);
        } else {
            setData([]);
        }
    }, [serviceId?.id]);
    
    function countAllChildren(nodes) {
      let count = 0;
    
      for (const node of nodes) {
        if (Array.isArray(node.children) && node.children.length > 0) {
          count += node.children.length; // cộng số lượng children hiện tại
          count += countAllChildren(node.children); // đệ quy nếu có children lồng
        }
      }
      return count;
    }

    useEffect(() => {
         if(typeProps) {
            const p = { ...pagination, page: 1 };
            setPagination(p);
            setData([]);
            fetchData(p);
         }
    }, []);
    
    const onScroll = useCallback(
        (event) => {
          const lengthDataTree = countByChildren ? countAllChildren(data) + data?.length : data?.length;
            const checkLength = lengthDataTree < 200;
            if (checkLength) return;
            let element = event.target;
            const bottom = element.scrollHeight - element.scrollTop * 1.2 < element.clientHeight;
            const totalPage = getTotalPage(pagination?.total, 200);
            if (bottom && !isLoadMore && pagination.page < totalPage && !dataSearch) {
                const currentPage = {
                    ...pagination,
                    page: pagination.page + 1,
                };
                setPagination(currentPage);
                fetchData(currentPage);
            }
        },
        [isLoadMore, setPagination, pagination, dataSearch, data]
    );

    const fetchDataSearch = async (data) => {
        const payload = {
            type_menu: typeMenu,
            service_ids: typeProps ? [] : [serviceId?.id],
            limit: 200,
            check_config_request_rule: checkConfigRequestRule,
            ...data,
        };
        const res = await getListThemeGroupByApi(payload);
        const { RESULT = '', list_type = [] } = res?.data?.result;
        if (RESULT === 'SUCCESS') {
            setDataSearch((prev) => list_type);
        }
        setIsSearch(false);
    };

    useEffect(() => {
        if (!isEmpty(keySearch)) {
            const timeOutId = setTimeout(() => {
                const payload = { page: 1, limit: 200, keyword: keySearch };
                fetchDataSearch(payload);
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [keySearch]);
    return (
        <TopicTreeSelect
            data={dataSearch ? dataSearch : data}
            name={name}
            error={get(errors, name, '')}
            require={require}
            placeholder={t('chon_chu_de')}
            label={t('chu_de')}
            onChangeSearch={onChangeSearch}
            isSearching={isSearch}
            onScroll={onScroll}
            isLoadMore={isLoadMore}
            textFieldStyle={textFieldStyle}
            styleLabel={styleLabel}
            {...rest}
        />
    );
};

export default NewTopicTreeSelect;
