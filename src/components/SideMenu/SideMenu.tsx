import { Fragment, useState, useEffect, type MouseEvent } from "react";
import { FiPlus, FiMinus } from "react-icons/fi";
import "./SideMenu.css";
import logo from "../../assets/logo.svg";
import menuLogo from "../../assets/menu.svg";
import { useReportContext } from "../../context/ReportContext";
import { getCodeColor } from "../../utils/codeColors";
import EndpointsList from "../EndpointsList/EndpointsList";

interface SideMenuProps {
  isCollapsed: boolean;
  onCollapseToggle: () => void;
}

const SideMenu = ({ isCollapsed, onCollapseToggle }: SideMenuProps) => {
  const { data, selectedCodes, setSelectedCodes, showTotal } =
    useReportContext();
  const [expandedCodes, setExpandedCodes] = useState<string[]>([]);

  const sortedCodes = Object.entries(data.codes)
    .map(([code, total]) => ({ code, total }))
    .sort((a, b) => b.total - a.total);

  // Collapse endpoint lists of codes that are no longer selected
  // (manual deselect, "All Codes", or narrowing to one code via an endpoint)
  useEffect(() => {
    setExpandedCodes((prev) => {
      const next = prev.filter((c) => selectedCodes.includes(c));
      return next.length === prev.length ? prev : next;
    });
  }, [selectedCodes]);

  const toggleCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const toggleExpand = (e: MouseEvent, code: string) => {
    e.stopPropagation(); // don't trigger toggleCode
    if (!selectedCodes.includes(code)) {
      setSelectedCodes((prev) => [...prev, code]);
    }
    setExpandedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const clearAll = () => {
    setSelectedCodes([]);
  };

  return (
    <div className={`side-menu ${isCollapsed ? "collapsed" : ""}`}>
      <div className="logo-wrapper">
        <img src={logo} alt="Logo" className="logo" />
        <h1 className="logo-text">Errors Inspector</h1>
        <img
          src={menuLogo}
          alt="Menu"
          className="collapse-toggle"
          onClick={onCollapseToggle}
        />
      </div>

      <ul>
        <li className="report-code-nav-header">
          <span>Code</span>
          <span>Total</span>
        </li>

        <li
          className={`report-code-nav ${showTotal ? "active" : ""}`}
          onClick={clearAll}
        >
          <span className="code-left">
            <span
              className={`color-dot ${showTotal ? "on" : ""}`}
              style={
                showTotal ? { backgroundColor: "var(--orange)" } : undefined
              }
            />
            <span className="code-name">All Codes</span>
          </span>
          <span className="code-right">
            <span>{data.total}</span>
            <span className="expand-toggle placeholder" />
          </span>
        </li>

        {sortedCodes.map(({ code, total }) => {
          const isSelected = selectedCodes.includes(code);
          const isExpanded = isSelected && expandedCodes.includes(code);

          return (
            <Fragment key={code}>
              <li
                className={`report-code-nav ${isSelected ? "active" : ""}`}
                onClick={() => toggleCode(code)}
              >
                <span className="code-left">
                  <span
                    className={`color-dot ${isSelected ? "on" : ""}`}
                    style={
                      isSelected
                        ? { backgroundColor: getCodeColor(code) }
                        : undefined
                    }
                  />
                  <span className="code-name" title={code}>
                    {code}
                  </span>
                </span>
                <span className="code-right">
                  <span>{total}</span>
                  <button
                    type="button"
                    className={`expand-toggle ${isExpanded ? "open" : ""}`}
                    onClick={(e) => toggleExpand(e, code)}
                    aria-expanded={isExpanded}
                    title={isExpanded ? "Hide endpoints" : "Show endpoints"}
                  >
                    {isExpanded ? <FiMinus /> : <FiPlus />}
                  </button>
                </span>
              </li>

              {isExpanded && <EndpointsList code={code} />}
            </Fragment>
          );
        })}
      </ul>
    </div>
  );
};

export default SideMenu;