import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import React from 'react'
import useStyles from './styles';

function CollapseDetail(props) {
  const { defaultShow, children, title } = props;
  const classes = useStyles();
  return (
    <div className={classes.root}>
      <Accordion defaultExpanded={defaultShow}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography className="title-collapse" component="span" style={{fontWeight: 600, marginBottom: 10}}>{title}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {children}
        </AccordionDetails>
      </Accordion>
    </div>
  )
}

export default CollapseDetail