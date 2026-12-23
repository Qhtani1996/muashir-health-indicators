*! muashir 1.0.0  Mu'ashir health indicators: Saudi Arabia alone, or against the GCC or the G20
*! https://muashir.org
program define muashir
    version 14
    syntax [anything(name=indicator)] [, Group(string) Year(string) SEX(string) BAR CLEAR BASE(string)]

    if "`base'" == "" {
        local base "https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare"
    }
    local group = lower("`group'")
    if "`group'" == "" local group "gcc"
    if !inlist("`group'", "saudi", "gcc", "g20") {
        display as error "group() must be saudi, gcc or g20"
        exit 198
    }
    if "`sex'" == "" local sex "both"
    if !inlist("`sex'", "both", "female", "male") {
        display as error "sex() must be both, female or male"
        exit 198
    }

    * muashir list: show what is available and leave the data in memory alone
    if inlist("`indicator'", "", "list") {
        preserve
        quietly {
            import delimited using "`base'/saudi.csv", clear varnames(1) encoding("utf-8")
            bysort indicator: keep if _n == 1
        }
        forvalues i = 1/`=_N' {
            display as result indicator[`i'] as text _col(28) name[`i'] " (" unit[`i'] ")"
        }
        restore
        exit
    }

    * stops here with Stata's usual message if unsaved data would be lost and clear was not given
    quietly import delimited using "`base'/`group'.csv", `clear' varnames(1) encoding("utf-8") asdouble

    quietly count if indicator == "`indicator'"
    if r(N) == 0 {
        display as error "unknown indicator `indicator'. Type: muashir list"
        exit 111
    }
    quietly levelsof country, local(members)
    quietly keep if indicator == "`indicator'" & sex == "`sex'"

    if "`year'" == "" {
        if "`group'" == "saudi" local year "all"
        else local year "latest"
    }
    if "`year'" == "latest" quietly keep if latest == 1
    else if "`year'" != "all" {
        confirm integer number `year'
        quietly keep if year == `year'
    }
    if _N == 0 {
        display as error "no `indicator' data for group(`group') year(`year') sex(`sex')"
        exit 2000
    }

    quietly summarize year
    local manyyears = r(min) < r(max)
    local dec = decimals[1]
    if `manyyears' sort country year
    else if better[1] == "lower" sort value
    else gsort -value
    format value lower upper %9.`dec'f

    * members of the group with no figure in the year shown
    local gone ""
    if !`manyyears' {
        quietly levelsof country, local(have)
        local absent : list members - have
        foreach c of local absent {
            if "`gone'" != "" local gone "`gone', "
            local gone "`gone'`c'"
        }
        if "`gone'" != "" local gone "No `=year[1]' figure for: `gone'"
    }

    local title = name[1]
    local short = short[1]
    local unit = unit[1]
    local source = source[1]
    local y = year[1]
    display as text _newline "`title' (`unit'), `sex'"
    list country year value lower upper, noobs separator(0) abbreviate(12)
    if "`gone'" != "" display as text "`gone'"
    display as text "Source: `source', via Mu'ashir (muashir.org)"
    keep indicator name unit iso3 country year sex value lower upper source

    if "`bar'" == "" exit

    local people ""
    if "`sex'" != "both" local people ", `sex'"
    local note "Source: `source', via Mu'ashir (muashir.org)"
    if "`group'" == "saudi" {
        twoway bar value year, barwidth(0.8) color("11 122 85") ///
            yscale(range(0)) ylabel(#5, angle(0)) xlabel(, nogrid) xtitle("") ytitle("`unit'") ///
            title("`short'`people', Saudi Arabia", size(medium)) note("`note'") graphregion(color(white))
        exit
    }
    if `manyyears' {
        display as error "a bar chart of a group needs one year: use year(latest) or a year such as year(2015)"
        exit 198
    }
    tempvar pos label
    quietly generate `pos' = _N - _n + 1
    quietly generate `label' = string(value, "%9.`dec'f")
    local names ""
    forvalues i = 1/`=_N' {
        local p = `pos'[`i']
        local c = country[`i']
        local names `"`names' `p' "`c'""'
    }
    quietly summarize value
    local top = r(max) * 1.1
    local who = cond("`group'" == "gcc", "GCC countries", "G20 countries")
    twoway (bar value `pos' if iso3 != "SAU", horizontal barwidth(0.7) color("201 201 201")) ///
        (bar value `pos' if iso3 == "SAU", horizontal barwidth(0.7) color("11 122 85")) ///
        (scatter `pos' value, msymbol(none) mlabel(`label') mlabposition(3) mlabcolor(black)), ///
        ylabel(`names', angle(0) nogrid noticks labsize(small)) ytitle("") ///
        xscale(range(0 `top')) xlabel(#5) xtitle("`unit'") legend(off) ///
        title("`short'`people', `who', `y'", size(medium)) note("`gone'" "`note'") graphregion(color(white))
end
