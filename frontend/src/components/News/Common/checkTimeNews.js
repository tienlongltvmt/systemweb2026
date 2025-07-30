import { convertDateStringToLocal } from "@constants/shared";
import moment from "moment";


const checkTimeNews = (date) => {

    const dateTimeLocal = moment.utc(date).local().format('YYYY-MM-DD HH:mm:ss'); 

    const overDate = moment(dateTimeLocal)
    
    const curDate = moment();
    
    const minutes = curDate.diff(overDate, 'minutes')

    const hours = (minutes - minutes % 60) / 60

    const days = (hours - hours % 24) / 24

    if(days > 5){
        return convertDateStringToLocal(date)
    }
    if(days >= 1 && days <= 5){
        return `${days} ngày trước`
    }
    if(hours > 0) {
        return `${hours} giờ trước`
    }
    if(minutes > 10){
        return `${minutes} phút trước`;
    }
    return 'Vừa xong'
}
export default checkTimeNews