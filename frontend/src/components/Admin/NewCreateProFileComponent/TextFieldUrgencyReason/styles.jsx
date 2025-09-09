import { makeStyles } from '@material-ui/core/styles';
export default makeStyles((theme) => ({
    divUrgency:{
        "& .MuiFormControl-root ":{
            // background: "#FFFFFF",
            // border:" 1px solid #D8D8D8;",
            borderRadius: 10,
            height: 40,
            "& input":{
                "&::placeholder":{
                    fontStyle:'normal',
                    fontFamily: 'Roboto',
                    fontWeight: 400,
                    fontSize: 14,
                    lineHeight: "20px",
                    color: "#7E7E7E",
                }
            }
        }
    }
}));
