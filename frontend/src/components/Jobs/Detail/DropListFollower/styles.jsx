import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    containerPopover:{
            borderRadius:"10px !important",
            width:242,
    },
    boxDropList:{
       display: 'flex', 
       alignItems: 'center', 
       textAlign: 'center',
       gap:4.5,
       cursor:'pointer',
       marginLeft: 24,
       marginTop: 0,
       justifyContent: 'center'
    },
    TextDropList:{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        cursor: 'pointer',
        '& p': {
          fontWeight: 500,
          fontSize: 14,
          lineHeight: '150%',
          letterSpacing: '0px',
          color: colors.brandSecondC1000
        }
    },
    count:{
        fontFamily: 'Roboto',
        fontStyle: "normal;",
        fontWeight: "700",
        fontSize: "12px;",
        lineHeight: "16px;",
        color: "#F29D41"
    },
    itemFollower:{
        padding: "8px 12px !important",
        gap:6.5,
        "& .MuiTypography-root":{
            fontFamily: 'Roboto',
            fontStyle: "normal;",
            fontWeight: "500;",
            fontSize: "14px;",
            lineHeight: "20px;",
            color: "#222222"
        }
    },
}));
