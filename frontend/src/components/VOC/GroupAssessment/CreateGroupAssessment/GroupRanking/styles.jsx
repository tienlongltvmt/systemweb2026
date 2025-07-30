import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    GroupRanking:{
        // height: "calc(100vh - 250px - 55px)",
        overflow: "auto",
        padding: 4,
    },
    root:{
        display:'flex',
        flexDirection:'column',
        background: "#FFFFFF",
        boxShadow: "0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)",
        borderRadius: 10,
        margin:'8px 0',
        padding:16,
        overflow:'hidden',
    },
    boxField:{
        display:'flex',
        gap:20,
        flexWrap: "wrap",
        marginBottom:20,
    },
    boxAction:{
        display:'flex',
        gap:20,
        justifyContent:'flex-end',
        alignItems:'center'
    },
    boxOrganization:{
        display:'flex',
        flexDirection:'column',
        background: "#FFFFFF",
        boxShadow: "0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)",
        borderRadius: 10,
        // height: window.innerHeight < 800 ? "calc(100vh - 250px - 295px)" : "calc(100vh - 250px - 300px - 64px)",
    },
    headOrganization:{
        background: "#F9F1DA",
        borderBottom: "1px solid #F9CEA0",
        borderRadius: "10px 10px 0px 0px",
        height:48,
        padding:8,
        display:'flex',
        alignItems:'center',
        justifyContent:'space-between',
    },
    title:{
        fontWeight: 700,
        fontSize: 12,
        lineHeight: "14px",
        textTransform: "uppercase",
        color: "#794F20;"
    },
    groupBtnAction:{
        display:'flex',
        alignItems:'center',
        gap:12,
        marginTop:8,
        justifyContent:'flex-end'
    },
}));