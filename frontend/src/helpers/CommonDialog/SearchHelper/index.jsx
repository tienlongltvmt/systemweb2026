import React, {useEffect} from 'react';
import * as searchActions from '@actions/search';
import { connect,useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

function onSearchHelper(props) {
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();

    const dataSearch = useSelector(state => state.search.dataSearch);
    const statusSearch = useSelector(state => state.search.status);

    const {modelName, limit, key_word} = props; 
    useEffect(() => {
        dispatch(searchActions.search({
            login: userInfoAruze.login ,
            modelName: modelName,
            key_word: key_word,
            limit: limit
        }));
    }, []);
    return; 

};
export { onSearchHelper };
