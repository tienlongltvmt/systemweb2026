import { colors } from "@constants/colors";
import { makeStyles } from "@material-ui/styles";

export default makeStyles(theme => ({
    textNotification: {
        fontSize: '18px',
        fontWeight: 600,
        marginBottom: '16px',
        marginTop: '16px'
    },
    textApp: {
        fontSize: '18px',
        fontWeight: 600,
    },
    listItem: {
        borderWidth:0,
        borderTopWidth: 1, 
        borderStyle:'solid',
        display:'flex',
        justifyContent: 'space-between',
        borderColor: colors?.borderGray,
        '&.MuiListItem-dense':{
            paddingTop: '0',
            paddingBottom: '0'
        },
        '&:first-child': {
            borderWidth:0,
        },
    },
    divIcon:{
        width:36,
        height:36,
        borderRadius:"50%",
        background: "#F5F5F5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
        cursor:'pointer',
    },
    btnSave: {
        '& .MuiTypography-root': {
            color: 'white !important'
        }
    },
    btnCancel: {
        '& .MuiTypography-root': {
            color: '#005FAF !important'
        }
    }
}))
