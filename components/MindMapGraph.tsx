import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { 
  select, 
  hierarchy, 
  tree, 
  zoom as d3Zoom, 
  zoomIdentity, 
  HierarchyNode as D3HierarchyNode,
  HierarchyLink as D3HierarchyLink
} from 'd3';
import { MindMapNode } from '../types';

export interface MindMapGraphRef {
  downloadRoadmap: () => void;
  resetZoom: () => void;
}

interface MindMapGraphProps {
  data: MindMapNode;
  onNodeClick?: (node: MindMapNode) => void;
}

// Extend D3's hierarchy node with our custom properties
type HierarchyNode = D3HierarchyNode<MindMapNode> & {
  x0?: number;
  y0?: number;
  _children?: HierarchyNode[];
};

export const MindMapGraph = forwardRef<MindMapGraphRef, MindMapGraphProps>(({ data, onNodeClick }, ref) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HierarchyNode | null>(null);
  const zoomBehaviorRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const onNodeClickRef = useRef(onNodeClick);
  useEffect(() => {
    onNodeClickRef.current = onNodeClick;
  }, [onNodeClick]);

  // Config for Trading Theme
  const duration = 500;
  const nodeWidth = 240; 
  const nodeHeight = 90; 
  const levelSpacing = 320; 

  const diagonal = (s: {x: number, y: number}, d: {x: number, y: number}) => {
    return `M ${s.y} ${s.x}
            C ${(s.y + d.y) / 2} ${s.x},
              ${(s.y + d.y) / 2} ${d.x},
              ${d.y} ${d.x}`;
  };

  const getCardHTML = (d: HierarchyNode) => {
    const isRoot = d.depth === 0;
    const isPhase = d.depth === 1;
    const isModule = d.depth === 2;
    
    const metaType = d.data.metadata?.type;
    const isProjectNode = metaType === 'project';
    const isMiniProject = metaType === 'miniproject';
    const isQuiz = metaType === 'quiz';
    const isProjectChild = d.parent?.data.metadata?.type === 'project';
    const isProjectContext = isProjectNode || isProjectChild;

    const durationValue = d.data.metadata?.duration;

    // TRADING THEME COLORS (Dark Mode)
    let bgClass = "";
    let borderClass = "";
    let textClass = "";
    let badgeStyle = "";
    let inlineBg = ""; 

    if (isRoot) {
        // The "Ticker" Root
        bgClass = "bg-slate-900";
        borderClass = "border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.3)]";
        textClass = "text-white uppercase tracking-wider font-black";
        badgeStyle = "bg-indigo-600 text-white border-indigo-400";
        inlineBg = "#0f172a";
    } else if (isProjectContext) {
        if (isPhase || isProjectNode) { 
            // Capstone Phase (Gold)
            bgClass = "bg-slate-900";
            borderClass = "border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.2)]";
            textClass = "text-amber-400";
            badgeStyle = "bg-amber-900/50 text-amber-300 border-amber-600";
            inlineBg = "#0f172a";
        } else { 
            // Project Task (Gold tint)
            bgClass = "bg-slate-800";
            borderClass = "border-amber-900/50 hover:border-amber-500 shadow-sm";
            textClass = "text-slate-300";
            badgeStyle = "bg-slate-900 text-amber-500 border-slate-700";
            inlineBg = "#1e293b";
        }
    } else if (isMiniProject) {
        // Mini Project (Orange)
        bgClass = "bg-slate-800";
        borderClass = "border-orange-900/50 hover:border-orange-500 shadow-sm";
        textClass = "text-orange-400";
        badgeStyle = "bg-slate-900 text-orange-500 border-slate-700";
        inlineBg = "#1e293b";
    } else if (isQuiz) {
        // Quiz (Red/Risk)
        bgClass = "bg-slate-800";
        borderClass = "border-rose-900/50 hover:border-rose-500 shadow-sm";
        textClass = "text-rose-400";
        badgeStyle = "bg-slate-900 text-rose-500 border-slate-700";
        inlineBg = "#1e293b";
    } else if (isPhase) {
        // Standard Phase (Blue/Stability)
        bgClass = "bg-slate-900";
        borderClass = "border-slate-600 hover:border-indigo-400 shadow-md";
        textClass = "text-indigo-300";
        badgeStyle = "bg-slate-800 text-indigo-400 border-slate-600";
        inlineBg = "#0f172a";
    } else if (isModule) {
        // Module (Green/Growth)
        bgClass = "bg-slate-800";
        borderClass = "border-emerald-900/50 hover:border-emerald-500 shadow-sm";
        textClass = "text-emerald-400";
        badgeStyle = "bg-slate-900 text-emerald-500 border-slate-700";
        inlineBg = "#1e293b";
    } else {
        // Topic (Neutral)
        bgClass = "bg-slate-800";
        borderClass = "border-slate-700 hover:border-slate-400 shadow-sm";
        textClass = "text-slate-300";
        badgeStyle = "bg-slate-900 text-slate-400 border-slate-700";
        inlineBg = "#1e293b";
    }

    const containerClass = `w-full flex flex-col justify-center px-5 py-3 transition-all duration-300 select-none rounded-xl border relative group ${bgClass} ${borderClass} ${textClass}`;
    const labelClass = isRoot ? "text-base text-center font-mono" : "text-sm font-bold leading-tight mb-1 pr-4 font-sans tracking-tight";
    const descClass = isRoot ? "hidden" : "text-[10px] opacity-60 leading-relaxed line-clamp-2 font-mono";

    const clockIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;
    const projectIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    const quizIcon = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;

    let icon = clockIcon;
    if (isProjectContext || isMiniProject) icon = projectIcon;
    if (isQuiz) icon = quizIcon;

    return `
      <div class="w-full h-full flex items-center justify-center" xmlns="http://www.w3.org/1999/xhtml">
        <div class="${containerClass}" style="background-color: ${inlineBg}; box-sizing: border-box; height: ${nodeHeight}px;">
            ${durationValue ? `
            <div class="absolute -top-2.5 right-4 px-2 py-0.5 rounded text-[9px] font-bold flex items-center gap-1 shadow-sm border uppercase tracking-wide font-mono ${badgeStyle} z-10">
                ${icon}
                <span>${durationValue}</span>
            </div>` : ''}
            
            <div class="${labelClass}">${d.data.label}</div>
            ${!isRoot && d.data.description ? `<div class="${descClass}">${d.data.description}</div>` : ''}
            
            <!-- Corner Accent for Tech Feel -->
            <div class="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-current opacity-30 rounded-br-lg"></div>
        </div>
      </div>
    `;
  };

  useImperativeHandle(ref, () => ({
    downloadRoadmap: async () => {
      let container: HTMLDivElement | null = null;
      try {
          const { toPng } = await import('html-to-image');
          const fullData = JSON.parse(JSON.stringify(data));
          const root = hierarchy<MindMapNode>(fullData);
          const treeMap = tree<MindMapNode>().nodeSize([nodeHeight + 40, nodeWidth + 100]);
          const rootNode = treeMap(root) as HierarchyNode;
          const nodes = rootNode.descendants();
          const links = rootNode.links();
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          nodes.forEach(d => {
              d.y = d.depth * levelSpacing;
              if (d.x < minX) minX = d.x;
              if (d.x > maxX) maxX = d.x;
              if (d.y < minY) minY = d.y;
              if (d.y > maxY) maxY = d.y;
          });
          const padding = 100;
          const width = (maxY - minY) + nodeWidth + (padding * 2);
          const height = (maxX - minX) + nodeHeight + (padding * 2);

          container = document.createElement('div');
          container.style.position = 'fixed';
          container.style.top = '0';
          container.style.left = '0';
          container.style.width = `${width}px`;
          container.style.height = `${height}px`;
          container.style.zIndex = '-10000'; 
          container.style.backgroundColor = '#020617'; // Dark background for download
          container.style.backgroundImage = 'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)';
          container.style.backgroundSize = '40px 40px';
          
          document.body.appendChild(container);

          const svg = select(container).append('svg')
              .attr('width', width)
              .attr('height', height)
              .attr('xmlns', 'http://www.w3.org/2000/svg')
              .attr('xmlns:xhtml', 'http://www.w3.org/1999/xhtml')
              .style('font-family', '"Inter", system-ui, sans-serif')
              .append('g')
              .attr('transform', `translate(${padding - minY}, ${padding - minX + nodeHeight/2})`);

          svg.selectAll('.link')
              .data(links)
              .enter().append('path')
              .attr('class', 'link')
              .attr('fill', 'none')
              .attr('stroke', '#334155') // Dark mode link color
              .attr('stroke-width', 1.5)
              .attr('d', (d: any) => {
                   return diagonal({x: d.source.x, y: d.source.y + nodeWidth}, {x: d.target.x, y: d.target.y});
              });

          const node = svg.selectAll('.node')
              .data(nodes)
              .enter().append('g')
              .attr('class', 'node')
              .attr('transform', d => `translate(${d.y},${d.x})`);

          const foHeight = nodeHeight + 40; 
          const foY = -(foHeight / 2);

          const fo = node.append('foreignObject')
              .attr('width', nodeWidth)
              .attr('height', foHeight)
              .attr('x', 0) 
              .attr('y', foY)
              .style('overflow', 'visible');

          fo.append('xhtml:div')
              .style('width', '100%')
              .style('height', '100%')
              .attr('class', 'node-content')
              .html(d => getCardHTML(d));

          await new Promise(resolve => setTimeout(resolve, 1000));
          await document.fonts.ready;

          const dataUrl = await toPng(container, {
              backgroundColor: '#020617',
              width: width,
              height: height,
              cacheBust: true,
              style: { transform: 'none' }
          });
          
          const link = document.createElement('a');
          link.download = `${data.label.replace(/\s+/g, '_')}_roadmap.png`;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

      } catch (err) {
          console.error('Download failed:', err);
          alert('Failed to generate roadmap image. Please try again.');
      } finally {
          if (container) {
              document.body.removeChild(container);
          }
      }
    },
    resetZoom: () => {
        if (svgRef.current && zoomBehaviorRef.current) {
             const svg = select(svgRef.current);
             svg.transition().duration(750).call(
                 zoomBehaviorRef.current.transform,
                 zoomIdentity.translate(100, dimensions.height / 2 - nodeHeight/2).scale(0.85)
             );
        }
    }
  }));

  useEffect(() => {
    if (!wrapperRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });
    resizeObserver.observe(wrapperRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!data || dimensions.width === 0) return;
    
    const svg = select(svgRef.current);
    svg.selectAll("*").remove(); 

    const dataCopy = JSON.parse(JSON.stringify(data));
    const root = hierarchy<MindMapNode>(dataCopy) as HierarchyNode;
    
    root.x0 = dimensions.height / 2;
    root.y0 = 100;

    const collapse = (d: HierarchyNode) => {
      if (d.children) {
        d._children = d.children as HierarchyNode[];
        d._children.forEach(collapse);
        d.children = undefined;
      }
    };

    if (root.children) {
        root.children.forEach(d => {
             const node = d as HierarchyNode;
             const isProject = node.data.metadata?.type === 'project';
             if (!isProject) {
                 node.children?.forEach(c => collapse(c as HierarchyNode));
                 node._children = node.children as HierarchyNode[];
                 node.children = undefined;
             }
        });
    }

    rootRef.current = root;

    const g = svg.append('g').attr('class', 'container');
    
    const zoomBehavior = d3Zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 3])
        .on('zoom', (event) => g.attr('transform', event.transform));
    
    zoomBehaviorRef.current = zoomBehavior;
        
    svg.call(zoomBehavior);
    svg.call(zoomBehavior.transform as any, zoomIdentity.translate(100, dimensions.height / 2 - nodeHeight/2).scale(0.85));

    update(root);
  }, [data, dimensions.width]);

  const update = (source: HierarchyNode) => {
    if (!svgRef.current || !rootRef.current) return;
    const svg = select(svgRef.current);
    const g = svg.select<SVGGElement>('g.container');
    const root = rootRef.current;

    const treeMap = tree<MindMapNode>().nodeSize([nodeHeight + 40, nodeWidth + 100]);
    const treeData = treeMap(root);

    const nodes = treeData.descendants() as HierarchyNode[];
    const links = treeData.links();

    nodes.forEach(d => { d.y = d.depth * levelSpacing; });

    const node = g.selectAll<SVGGElement, HierarchyNode>('g.node')
      .data(nodes, d => d.data.id);

    const nodeEnter = node.enter().append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${source.y0 ?? 0},${source.x0 ?? 0})`)
      .attr('fill-opacity', 0)
      .attr('stroke-opacity', 0)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
         if (!d.children && !d._children && onNodeClickRef.current) {
             onNodeClickRef.current(d.data);
         }
      });

    const foHeight = nodeHeight + 40; 
    const foY = -(foHeight / 2);

    const fo = nodeEnter.append('foreignObject')
      .attr('width', nodeWidth)
      .attr('height', foHeight)
      .attr('x', 0) 
      .attr('y', foY);

    fo.append('xhtml:div')
      .style('width', '100%')
      .style('height', '100%')
      .attr('class', 'node-content')
      .html(d => getCardHTML(d));

    const toggler = nodeEnter.append('g')
        .attr('class', 'toggler')
        .attr('transform', `translate(${nodeWidth}, 0)`)
        .style('cursor', 'pointer')
        .on('click', (event, d) => {
            event.stopPropagation();
            if (d.children || d._children) {
                toggle(d);
            }
        });

    toggler.append('circle')
        .attr('r', 12)
        .attr('fill', '#1e293b') // Dark background
        .attr('stroke', '#475569') // Dark border
        .attr('stroke-width', 1.5)
        .attr('class', 'transition-colors hover:stroke-indigo-400 hover:fill-slate-800');

    toggler.append('path')
        .attr('d', 'M-3 0 L3 0 M0 -3 L0 3') 
        .attr('stroke', '#94a3b8')
        .attr('stroke-width', 1.5)
        .attr('stroke-linecap', 'round')
        .attr('class', 'icon-path');

    const nodeMerged = node.merge(nodeEnter);
    nodeMerged.select('.node-content').html(d => getCardHTML(d));
    nodeMerged.select('.toggler')
        .style('opacity', d => (d.children || d._children) ? 1 : 0)
        .select('path')
        .attr('d', d => d.children ? 'M-3 0 L3 0' : 'M-3 0 L3 0 M0 -3 L0 3'); 

    nodeMerged.transition().duration(duration)
      .attr('transform', d => `translate(${d.y},${d.x})`)
      .attr('fill-opacity', 1)
      .attr('stroke-opacity', 1);

    const nodeExit = node.exit().transition().duration(duration)
      .attr('transform', d => `translate(${source.y},${source.x})`) 
      .attr('fill-opacity', 0)
      .attr('stroke-opacity', 0)
      .remove();

    const link = g.selectAll<SVGPathElement, D3HierarchyLink<MindMapNode>>('path.link')
      .data(links, d => d.target.data.id);

    const linkEnter = link.enter().insert('path', 'g')
      .attr('class', 'link')
      .attr('d', d => {
        const o = { x: source.x0 ?? 0, y: source.y0 ?? 0 };
        return diagonal({x: o.x, y: o.y + nodeWidth}, {x: o.x, y: o.y});
      })
      .attr('fill', 'none')
      .attr('stroke', '#334155') // Link Color
      .attr('stroke-width', 1.5);

    link.merge(linkEnter).transition().duration(duration)
      .attr('d', d => diagonal({x: d.source.x, y: d.source.y + nodeWidth}, d.target));

    link.exit().transition().duration(duration)
      .attr('d', d => {
        const o = { x: source.x ?? 0, y: source.y ?? 0 };
        return diagonal({x: o.x, y: o.y + nodeWidth}, {x: o.x, y: o.y});
      })
      .remove();

    nodes.forEach(d => {
      d.x0 = d.x;
      d.y0 = d.y;
    });
  };

  const toggle = (d: HierarchyNode) => {
    if (d.children) {
      d._children = d.children as HierarchyNode[];
      d.children = undefined;
    } else {
      d.children = d._children;
      d._children = undefined;
    }
    update(d);
  };

  return (
    <div ref={wrapperRef} className="w-full h-full bg-slate-950 overflow-hidden relative">
       {/* Trading Grid Background */}
       <div className="absolute inset-0 pointer-events-none opacity-[0.2] bg-chart-grid"></div>
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="w-full h-full block cursor-grab active:cursor-grabbing" />
    </div>
  );
});

MindMapGraph.displayName = 'MindMapGraph';