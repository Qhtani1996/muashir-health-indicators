{smcl}
{title:muashir}

{pstd}Health indicators from Mu'ashir (muashir.org) for Saudi Arabia alone, or against the GCC or the G20.

{title:Syntax}

{p 8 16 2}{cmd:muashir list}

{p 8 16 2}{cmd:muashir} {it:indicator} [{cmd:,} {opt g:roup(saudi|gcc|g20)} {opt y:ear(latest|all|#)} {opt sex(both|female|male)} {opt bar} {opt clear}]

{title:Description}

{pstd}Loads the indicator into memory and lists it as a table; {opt bar} also draws a bar chart.
The default group is gcc. The default year is every year for saudi, and the latest comparable year for gcc and g20.
{opt clear} is needed when the data in memory have unsaved changes.

{title:Examples}

{phang}{cmd:. muashir life_expectancy, group(saudi) bar clear}

{phang}{cmd:. muashir life_expectancy, group(gcc) bar clear}

{phang}{cmd:. muashir maternal_mortality, group(g20) year(2015) clear}
