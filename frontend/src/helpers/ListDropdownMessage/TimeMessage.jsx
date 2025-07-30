import { useEffect, useState } from "react";
import React from 'react'
import moment from "moment";
import 'moment/locale/vi'

const TimeMessage = (props) => {
    const { time } = props;
    const timeMoment = moment(time).fromNow();
    const [timeNow, setTimeNow] = useState(timeMoment)
    useEffect(() => {
        const interval = setInterval(() => {
            setTimeNow(timeMoment)
        }, 1000)
        return () => {
            clearInterval(interval)
        }
    }, [timeNow, time])

    return (
        <>
            {timeNow}
        </>
    );
}

export default TimeMessage
