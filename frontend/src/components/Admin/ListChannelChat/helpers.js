import {filter} from "lodash";

export const getDirectName = (usernames,owner)=>{
    if(!usernames) return "";
    return filter(usernames,(item => item !== owner)).join(",");
}

export const getDataSortByNewestLastMessage = (arr)=>{
    const arrClone = [...arr];
    return  arrClone.sort(function(a, b) {
        if(!a.lastMessage || !b.lastMessage) return 1;
        return (a.lastMessage._updatedAt < b.lastMessage._updatedAt) ? 1 : ((a.lastMessage._updatedAt > b.lastMessage._updatedAt) ? -1 : 0);
    });
}