[^Date]: 2025.02.03
[^Title]: λ-calculus的语法
[^Tag]: Informatics, Computation Theory, Lambda Calculus
[^Order]: 1

图灵(Turing)和丘奇(Church)都为“计算(computation)”建立了模型，图灵的模型是图灵机，丘奇的模型是$\lambda$-calculus。可以证明这两个模型在计算能力（可计算的函数的集合）上是等价的。

这两种模型对应着围绕“计算”这一数学概念建立的两种范式：

图灵机把“计算”看作一台机器在状态和存储之间的逐步变化。在这一范式之上发展出了Pascal、C等指令式(imperative)编程语言。这类程序按顺序执行语句，通过变量赋值修改内存状态，由此完成计算。

$\lambda$-calculus则把计算看作对表达式的变换。通过基本的归约(reduction)规则化简表达式，直到得到计算结果。在这一范式之上发展出了Lisp、Scheme、Haskell等函数式(functional)编程语言。这类程序以函数的定义、组合与应用为核心，尽量避免可变状态，计算表现为“表达式的求值”。

## $\lambda$-terms

在$\lambda$-calculus里，我们把符号$v$与若干个撇称为一个变量(variable)符号，全体变量符号的集合为$V=\{v,v',v'',\cdots\}$（可数个）。由以下构造规则归纳定义的符号串称为一个$\lambda$-term（也即，$\lambda$-term恰好是那些能由下面的规则在有限步内构造出来的符号串）：

- 单个变量$x\in V$是一个$\lambda$-term；
- 如果$M,N$都是$\lambda$-term，那么$(MN)$是一个$\lambda$-term；
- 如果$x\in V$，并且$M$是一个$\lambda$-term，那么$(\lambda xM)$是一个$\lambda$-term；

所有$\lambda$-term组成的集合记为$\Lambda$。例如，$((\lambda v(v'v))v'')\in \Lambda$。实际书写时，我们也会用$x,y,z,\cdots$来表示变量，并允许省略多余的括号。例如，$(\lambda x(yx))z\in \Lambda$。

## Free Variables

下面归纳地定义一个$\lambda$-term中的自由变量(free variables)集合。$\lambda$-term $M$中的自由变量集合记为$\text{FV}(M)$：

- 对于单个变量$x\in V$，$\text{FV}(x) = \{x\}$；
- 对于两个$\lambda$-term $M,N$，$\text{FV}(MN) = \text{FV}(M)\cup \text{FV}(N)$；
- 对于变量$x$与$\lambda$-term $M$，$\text{FV}(\lambda xM) = \text{FV}(M)\setminus \{x\}$

直观上，$\lambda x$“约束”了它后面的$M$中出现的$x$。

- 如果变量$x$在一个$\lambda$-term中的某次出现位于某个形如$\lambda xN$的子项之中，就称这次出现是受限的(bound)；
- 否则称这次出现是自由的(free)。

$\text{FV}(M)$恰好就是在$M$中有自由出现的变量的集合。注意，同一个变量可以在一个$\lambda$-term中既有自由出现又有受限出现，例如在$x(\lambda xx)$中，最左边的$x$是自由的，而$\lambda xx$中的$x$是受限的。

如果$M$中没有自由变量，也即$\text{FV}(M)=\varnothing$（比如$M\equiv\lambda x x$），就称$M$是一个closed $\lambda$-term。全体closed $\lambda$-term集合记为$\Lambda^0$。

## Substitutions

假设$M,N$是$\lambda$-term，$x$是一个变量，定义一个作用于$\lambda$-term $M$的操作“替换(substitution)” $[x:=N]$。操作的结果仍然是一个$\lambda$-term。用符号$\equiv$连接操作前后的$\lambda$-term，以此强调该操作是纯粹语法层面的。定义如下：

- 对于变量$y\in V$，若$y\neq x$，则$y[x:=N]\equiv y$；若$y=x$，则$x[x:=N]\equiv N$；
- 对于$\lambda$-term $M_1,M_2$，$(M_1M_2)[x:=N]\equiv(M_1[x:=N])(M_2[x:=N])$；
- $(\lambda xM)[x:=N]\equiv \lambda xM$；
- 对于变量$y$，若$y\neq x$且$y\not\in \text{FV}(N)$，则$(\lambda yM)[x:=N]\equiv\lambda y(M[x:=N])$；

Substitution操作可以理解为“把$M$中所有自由出现的$x$换作$N$”。例如，$(\lambda y(xy))[x:=z]\equiv \lambda y(zy)$。第三条说的是：在$\lambda xM$中，$x$的所有出现都是受限的，没有可以替换的自由出现，因此替换不改变它。例如$(\lambda xx)[x:=z]\equiv\lambda xx$。

而逻辑里“named variables”的substitution问题总是会引发一些繁琐的细节：在第四条中，我们规定定义只在“$y\neq x$且$y\not\in \text{FV}(N)$”这一前提成立的情况下有效。于是“$y\neq x$且$y\in \text{FV}(N)$”的情况到目前为止是未定义的。对这类情况，结合我们将来要赋予$\lambda$-calculus的语义，我们有如下期待：

- $(\lambda y(xy))[x:=y]$不能是$\lambda y(yy)$：原来自由的$y$被$\lambda y$“捕获(capture)”了，项的含义随之改变。我们期待的做法是先把$\lambda y(xy)$换成与之“等价”的$\lambda z(xz)$，然后由定义变换得到$(\lambda z(xz))[x:=y]\equiv \lambda z(yz)$。

这里所说的“等价”是指：只差受限变量名字的两个$\lambda$-term（如$\lambda xx$与$\lambda zz$，$\lambda y(xy)$与$\lambda z(xz)$）应当被看作同一个项。为此，我们要定义$\alpha$-equivalence来处理这种“等价”。

## $\alpha$-equivalence

我们已经定义了一个$\lambda$-term集合$\Lambda$。下面定义一个$\Lambda$集合上的等价关系（等价关系是满足自反、对称、传递的二元关系），称为$\alpha$-equivalence，用记号“$\overset{\alpha}{\equiv}$”表示。

首先，对于变量$x$和$\lambda$-term $M$，规定
$$
\lambda xM  \overset{\alpha}{\equiv} \lambda u(M[x:=u])\tag{$\alpha$}
$$
其中，$u$是一个全新的变量(fresh variable)。在这里，“全新”意味着$u$不是$x$，且不出现（以自由或受限的形式）在$M$中。由于$u$不在$M$中出现，计算$M[x:=u]$时substitution第四条的前提总是成立，所以$M[x:=u]$总是有定义的。全新的变量也总是存在的：$M$中只出现有限个变量，例如可以取撇数比$x$以及$M$中出现的所有变量都多一个的那个变量。

其次，与后文$\beta$-conversion的构造方式相同，我们还要求$\overset{\alpha}{\equiv}$满足相容性：（$M,M',Z\in \Lambda;x\in V$）

- $M\overset{\alpha}{\equiv} M'\implies MZ\overset{\alpha}{\equiv} M'Z$；
- $M\overset{\alpha}{\equiv} M'\implies ZM\overset{\alpha}{\equiv} ZM'$；
- $M\overset{\alpha}{\equiv} M'\implies \lambda xM\overset{\alpha}{\equiv} \lambda xM'$；

$\alpha$-equivalence定义为$\Lambda$上满足规则$(\alpha)$和上述相容性的最小的等价关系。相容性保证了改名可以发生在任意子项上。例如，$\lambda y(\lambda xx)\overset{\alpha}{\equiv}\lambda y(\lambda zz)$需要在子项$\lambda xx$内部改名，单靠规则$(\alpha)$是得不到的。

$\alpha$-equivalence直观上可以理解为，紧跟在$\lambda$后面的受限变量$x$仅仅起到一个“临时变量”的作用。换言之，我们并不关心这个变量的具体名字，它总是可以被换作一个全新的名字。

在$\Lambda$上定义了“$\overset{\alpha}{\equiv}$”这个等价关系以后，我们得到了这个等价关系对应的商集，也即全体$\alpha$-等价类的集合。从此以后，我们总是以等价类的视角看待一个$\lambda$-term。为了符号上的便利性，我们以后都把原始的$\Lambda$集合记为$\Lambda^-$，而用$\Lambda$表示这个等价类集合，即$\Lambda:=\Lambda^-/\overset{\alpha}{\equiv}$。相应地，此后$M\equiv N$表示$M$与$N$属于同一个等价类（模$\alpha$的语法相等）。

FV和substitution在等价类上都是良定义的。$\alpha$-等价的项有相同的自由变量，所以$\text{FV}$可以直接定义在等价类上。对于substitution，在等价类上我们总可以选取一个受限变量都不与$x$以及$\text{FV}(N)$重名的代表元（这称为变量约定(variable convention)），这样第四条的前提总是成立的，并且可以证明结果所在的等价类与代表元的选取无关。于是substitution成为$\Lambda$上处处有定义的操作。例如上一节的$(\lambda y(xy))[x:=y]$，取代表元$\lambda z(xz)$，得到$\lambda z(yz)$。

## $\beta$-conversion

下面在$\Lambda$（$\Lambda^-$上的一个等价类集合）上定义一个等价关系“$=_\beta$”，称为$\beta$-conversion。

对于$M,N\in \Lambda$，$x\in V$，规定
$$
(\lambda x M)N=_\beta M[x:=N]\tag{$\beta$}
$$
这称为$\beta$-axiom。直观上，$\beta$-axiom使得$\lambda xM$这样的项可以被看作“函数”。$x$是自变量，$M$是函数表达式。当一个函数“作用(apply)”在一个$\lambda$-term上时，就是把这个term“代入”函数表达式。

进一步规定“相容性规则(compatibility rules)”：（$M,M',Z\in \Lambda;x\in V$）

- $M=_\beta M'\implies MZ=_\beta M'Z$；
- $M=_\beta M'\implies ZM=_\beta ZM'$；
- $M=_\beta M'\implies \lambda xM=_\beta \lambda xM'$；

直观上，compatibility rules使得$\beta$-axiom可以“局部”地使用。一个$\lambda$-term可以很复杂，有了compatibility rules以后，对其中任何一个“子$\lambda$-term”都可以依据$\beta$-axiom做变换，而保持其余部分不变。

最后，$\beta$-conversion定义为由$\beta$-axiom与compatibility rules生成的等价闭包（自反对称传递闭包）。换言之，“$=_\beta$”是$\Lambda$上满足$\beta$-axiom和compatibility rules的最小的等价关系（满足相容性的等价关系也称为同余关系(congruence)）。

## Currying

根据$\beta$-axiom，$\lambda x M$可以看作“一元函数”。如果要表示“二元函数”，可以用形如$\lambda x(\lambda y M)$的term。这是因为数学上，“一个二元函数apply在两个term上”可以看作“该二元函数首先apply在第一个term上得到一个一元函数，这个一元函数再apply在第二个term上得到了函数值”。这种把多元函数拆分成多个一元函数的想法可以追溯到Frege和Schönfinkel，后因H.B. Curry的广泛使用而得名函数的“柯里化(Currying)”。

例如：记$F\equiv\lambda x(\lambda y M)$。$F$ apply在$N_1,N_2$上时应当写作$(FN_1)N_2$。根据$\beta$-conversion，有$(FN_1)N_2\equiv((\lambda x(\lambda y M))N_1)N_2=_\beta(\lambda y (M[x:=N_1]))N_2=_\beta(M[x:=N_1])[y:=N_2]$。（由变量约定，这里假定$y\neq x$且$y\not\in\text{FV}(N_1)$。）

如果$F$是$n$元函数，它apply在$N_1,\cdots,N_n$时应当写作$( \cdots((FN_1)N_2)\cdots N_n)$。方便起见，我们规定$\lambda$-term的apply是左结合的，这样我们就可以在表示多元函数时省略括号，写为$FN_1N_2\cdots N_n$。

而对于带有$\lambda$的形式，二元函数我们写$\lambda x_1(\lambda x_2 M)$，$n$元函数我们写$\lambda x_1(\lambda x_2(\lambda x_3(\cdots (\lambda x_nM))))$。所以，多个$\lambda x_i$之间是右结合的。方便起见，发明下面的符号来简化书写：只写一个$\lambda$，然后把变量并排依次写出，然后写一个点，然后写函数体，这样$n$元函数简写为$\lambda x_1x_2\cdots x_n.M$。

于是，用归纳法易证$(\lambda x_1\cdots x_n.M)N_1\cdots N_n=_\beta(( \cdots(M[x_1:=N_1])\cdots)[x_n:=N_n])$。（同样由变量约定，假定诸$x_i$互不相同，且都不在诸$N_j$中自由出现。）
