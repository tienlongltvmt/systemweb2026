import React,{useEffect,useState} from 'react';
import ListChannelChatComponent from '@components/Admin/ListChannelChat';
import axios from 'axios';
import {getLoginRocketApi} from '@services/apis/chat';
import * as chatActions from '@actions/chat';
import { withRouter } from 'react-router';
import { connect,useSelector,useDispatch } from 'react-redux';
import {
    bindActionCreators, compose,
} from 'redux';

// This file is no longer  in use
const RocketChatContainer =(props)=>{
    const {chatActionCreators} = props;

    const defaultFilter = {
        count: 15,
        offset:0, // bat dau tu 0
        sort: {
            "_updatedAt": -1
        },
        query: {
        name: { "$regex": "" }
      },
    }
    const countTotalChannelRocket = useSelector(state=> state?.chat?.totalChannelJoin);
    const dataGroupChat =useSelector(state=>state?.chat?.dataListChannelJoin) || [];
    const [filter, setFilter] = React.useState(defaultFilter)
   
    const handleChangeFilter = (data) => {
        setFilter({
            ...filter,
            ...data
        })
    }

    useEffect(() => {
        getData()
    }, [filter])

    const getData =() => {
        chatActionCreators.fetchAllChannelRocket({...filter})
    }
    return(
        <ListChannelChatComponent
            countTotalChannelRocket={countTotalChannelRocket}
            dataGroupChat={dataGroupChat}
            filter={filter}
            handleChangeFilter={handleChangeFilter}
         />
    );
};

const mapStateToProps = (state) => ({

});
const mapDispatchToProps = (dispatch) => ({
    chatActionCreators :bindActionCreators(chatActions,dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(RocketChatContainer);