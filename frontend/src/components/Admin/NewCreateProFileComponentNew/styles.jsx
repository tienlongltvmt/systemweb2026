import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';
const styleBoxStatus = {
borderRadius: "20px",
display: 'flex',
alignItems: 'center',
justifyContent:'center',
padding:'4px 8px',
height:25,
minWidth:149,
fontSize: "14px",
lineHeight: "16px",
background: "rgba(160, 160, 160, 0.16)",
}
export default makeStyles((theme) => ({
    root: {
        marginBottom:64,
    },
    rootHeader: {
        gap:8,
        minHeight: 52,
        width: '100%',
        display: 'flex',
        borderBottom: '1px solid #E6E8EC',
        paddingBottom: 21,
        flexDirection:'column',
        '& .MuiBox-root-198':{
            // width: '20%',
        },
        '& .MuiGrid-root':{
            padding:0,
            borderBottom:'unset',
        }
    },
    rootTitle:{
        display: 'flex',
        alignItems: 'center',
        justifyContent:'space-between',
    },
    rootStatus:{
        display: 'flex',
        alignItems: 'center',
        justifyContent:'flex-end',
        gap:8
    },
    headingStatus:{
        color: "#FFFFFF",
        ...styleBoxStatus
    },
    headingNameRequest:{
        color: "#292D32",
        fontWeight:'bold',
        ...styleBoxStatus
    },
    heading: {
        fontWeight: 'bold',
        color: "rgb(0, 0, 0)",
        fontSize:18,
        ...FONT_CONST,
    },
    footer: {
        zIndex:100,
        position: "fixed",
        width: "100%",
        bottom: 0,
        left: 0,
        padding: '18px 16px',
        paddingLeft: 288,
        height: 60,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
    },
    checkboxFooter: {
        display: 'flex',
        gap: 16,
        alignItems: "center",
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    boxMargin: {
        '& .MuiTextField-root':{
            display: 'flex',
            alignItems: 'center',
            border: 'none',
            borderBottom: '1px solid gray',
            borderRadius: 0,
            background: '#F7F8FD',
            boxShadow: 'inset 0px -1px 0px rgba(0, 0, 0, 0.25)',
            width:217,
        }
    },
    btnAdd:{
        border: "1px solid #007FFF",
        boxSizing: "border-box",
        borderRadius: "4px",
        height:36,
        width:120,

        display:'flex',
        alignItems:'center',
        justifyContent:'center',


        fontSize: "14px",
        lineHeight:'16px',
        textAlign: "center",
        color: "#007FFF",
    },
    divBtn:{
        display: 'flex',
        gap: 16
    },
    divNoData:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        fontSize: "18px",
        lineHeight:'22px',
        color: "#000",
        fontWeight:'bold',
    }
}));
