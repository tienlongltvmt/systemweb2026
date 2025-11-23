import React, { useState } from "react";
import { GanttSidebar } from "./GanttSidebar";
import { GanttTimeline } from "./GanttTimeline";
import "./index.scss";
import MainLayout from "@commons/MainLayout";
import { Box } from '@material-ui/core';

const GanttChart = ({ initialData }) => {
    const [tree, setTree] = useState();
    const [searchTerm, setSearchTerm] = useState("");

    const toggleNode = (nodeId) => {
        const toggleNodeRecursive = (nodes) => {
            return nodes.map((node) => {
                if (node.id === nodeId) {
                    return { ...node, isExpanded: !node.isExpanded };
                }
                if (node.children) {
                    return {
                        ...node,
                        children: toggleNodeRecursive(node.children),
                    };
                }
                return node;
            });
        };

        setTree(toggleNodeRecursive(tree));
    };

    return (
        // <div style={{ width: '100%',height: '100%',}}>
        <MainLayout>
            <Box id='detail-review-gantt-chart' className='wrap-declare-chart'>
                <div style={{height: '100px', marginBottom: '24px'}}>
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Reprehenderit quibusdam quia nisi eos eum quaerat, sequi accusantium eligendi adipisci atque error autem velit saepe fugit, voluptas voluptates? Eum, assumenda at?
                </div>
                <Box className='wrap-rounded rounded'>
                    <Box className='gantt-container'>
                        <GanttSidebar
                            tree={tree}
                            onToggleNode={toggleNode}
                            searchTerm={searchTerm}
                            onSearchChange={setSearchTerm}
                        />

                        <GanttTimeline
                            tree={tree}
                        // startDate={"2025-08-25"} 
                        // endDate={"2025-12-11"} 
                        />
                    </Box>
                    <div>Footer</div>
                </Box>
            </Box>
        </MainLayout>
        // </div>
    );
};

export default GanttChart
